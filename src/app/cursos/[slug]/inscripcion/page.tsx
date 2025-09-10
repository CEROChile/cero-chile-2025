import { supabaseServer } from "../../../../lib/supabaseServer";
import EnrollmentForm from "../../../../components/EnrollmentForm";
type Props = { params: { slug: string } };
export default async function CourseInscriptionPage({ params }: Props) {
  const s = supabaseServer();
  const { data: course, error } = await s.from("courses").select("*").eq("slug", params.slug).single();
  if (error || !course) return <div className="p-6">Curso no encontrado.</div>;
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-xl font-semibold">Inscripción — {course.title}</h1>
      <p className="text-sm text-gray-600">
        {course.start_date ?? ""} {course.end_date ? `→ ${course.end_date}` : ""}
      </p>
      <EnrollmentForm courseId={course.id} />
    </div>
  );
}
