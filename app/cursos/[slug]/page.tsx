import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CourseDetail } from "@/components/course-detail";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Course, Lesson } from "@/lib/types";

async function getCourse(slug: string) {
  const supabase = createPublicClient();
  const { data: course } = await supabase
    .from("pd_courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!course) return null;
  const [{ data: lessons }, { data: category }] = await Promise.all([
    supabase.from("pd_lessons").select("*").eq("course_id", course.id).order("position"),
    course.category_id
      ? supabase.from("pd_categories").select("name").eq("id", course.category_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  return { course: course as Course, lessons: (lessons ?? []) as Lesson[], category: category as Pick<Category, "name"> | null };
}

async function Detail({ slug }: { slug: string }) {
  const data = await getCourse(slug);
  if (!data) notFound();
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
      <CourseDetail course={data.course} lessons={data.lessons} categoryName={data.category?.name ?? "General"} />
    </main>
  );
}

export default function CursoPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
            <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
          </main>
        }
      >
        <ParamsResolver params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}

async function ParamsResolver({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Detail slug={slug} />;
}
