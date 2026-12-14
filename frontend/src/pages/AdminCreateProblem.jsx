import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";
import axiosClient from "../utils/axiosClient";

const problemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  topics: z.array(z.string()).min(1, "At least one topic is required"),
  visibleTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
        explanation: z.string().min(1, "Explanation is required"),
      })
    )
    .min(1, "At least one visible test case is required"),
  hiddenTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
      })
    )
    .min(1, "At least one hidden test case is required"),
  boilerPlateCode: z
    .array(
      z.object({
        language: z.enum(["java", "cpp", "python"]),
        boilerPlate: z.string().min(1, "Boilerplate code is required"),
      })
    )
    .length(3, "All three languages are required"),
  referenceSolution: z
    .array(
      z.object({
        language: z.enum(["java", "cpp", "python"]),
        code: z.string().min(1, "Reference code is required"),
      })
    )
    .length(3, "All three reference solutions are required"),
});

export default function AdminCreateProblem() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      topics: [],
      visibleTestCases: [{ input: "", output: "", explanation: "" }],
      hiddenTestCases: [{ input: "", output: "" }],
      boilerPlateCode: [
        { language: "java", boilerPlate: "" },
        { language: "cpp", boilerPlate: "" },
        { language: "python", boilerPlate: "" },
      ],
      referenceSolution: [
        { language: "java", code: "" },
        { language: "cpp", code: "" },
        { language: "python", code: "" },
      ],
    },
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible,
  } = useFieldArray({
    control,
    name: "visibleTestCases",
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden,
  } = useFieldArray({
    control,
    name: "hiddenTestCases",
  });

  const { fields: boilerFields } = useFieldArray({
    control,
    name: "boilerPlateCode",
  });

  const { fields: referenceFields } = useFieldArray({
    control,
    name: "referenceSolution",
  });

  const onSubmit = async (data) => {
    setSubmitError("");
    setSuccess(false);
    try {
      const response = await axiosClient.post("problem/admin", data, {
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => navigate("/admin"), 2000);
      }
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "An error occurred"
      );
    }
  };

  const handleTopicsChange = (e) => {
    const val = e.target.value;
    const topicsArray = val
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t);
    setValue("topics", topicsArray);
  };

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="inline-flex items-center gap-1.5 text-[13px] text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to dashboard</span>
        </button>

        <div className="space-y-1">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
            Admin / New
          </div>
          <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.01em] text-[#E8E6E1]">
            Create problem
          </h1>
        </div>

        {submitError && (
          <div className="border-l-2 border-[#E5705F] bg-[#17191D] px-4 py-3 text-[13px] text-[#E5705F]">
            {submitError}
          </div>
        )}

        {success && (
          <div className="border-l-2 border-[#5BB98C] bg-[#17191D] px-4 py-3 text-[13px] text-[#5BB98C]">
            Problem created. Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <section className="bg-[#111215] border border-[#24272D] rounded-[10px] p-5 sm:p-6 space-y-4">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] border-b border-[#24272D] pb-3">
              Basic information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#A3A5AB]">
                  Title
                </label>
                <input
                  {...register("title")}
                  className="w-full h-[40px] bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none"
                  placeholder="Two Sum"
                />
                {errors.title && (
                  <p className="text-[12px] text-[#E5705F]">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#A3A5AB]">
                  Difficulty
                </label>
                <select
                  {...register("difficulty")}
                  className="w-full h-[40px] bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] focus:outline-none cursor-pointer"
                >
                  <option value="easy" className="bg-[#111215]">
                    Easy
                  </option>
                  <option value="medium" className="bg-[#111215]">
                    Medium
                  </option>
                  <option value="hard" className="bg-[#111215]">
                    Hard
                  </option>
                </select>
                {errors.difficulty && (
                  <p className="text-[12px] text-[#E5705F]">
                    {errors.difficulty.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#A3A5AB]">
                Description (HTML supported)
              </label>
              <textarea
                {...register("description")}
                rows="5"
                className="w-full bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2.5 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none"
                placeholder="Problem statement, examples, and constraints..."
              />
              {errors.description && (
                <p className="text-[12px] text-[#E5705F]">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#A3A5AB]">
                Topics (comma separated)
              </label>
              <input
                onChange={handleTopicsChange}
                className="w-full h-[40px] bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none"
                placeholder="math, arrays, hash table"
              />
              {errors.topics && (
                <p className="text-[12px] text-[#E5705F]">
                  {errors.topics.message}
                </p>
              )}
            </div>
          </section>

          {/* Visible Test Cases */}
          <section className="bg-[#111215] border border-[#24272D] rounded-[10px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#24272D] pb-3">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                Visible test cases
              </h2>
              <button
                type="button"
                onClick={() =>
                  appendVisible({ input: "", output: "", explanation: "" })
                }
                className="h-[28px] px-2.5 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[12px] font-medium text-[#E8E6E1] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Add case</span>
              </button>
            </div>

            {visibleFields.map((field, index) => (
              <div
                key={field.id}
                className="bg-[#0B0C0E] border border-[#24272D] p-4 rounded-[6px] space-y-3 relative"
              >
                <button
                  type="button"
                  onClick={() => removeVisible(index)}
                  aria-label="Remove test case"
                  className="absolute top-3 right-3 text-[#7A7D84] hover:text-[#E5705F] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-6">
                  <div className="space-y-1">
                    <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Input
                    </label>
                    <textarea
                      {...register(`visibleTestCases.${index}.input`)}
                      rows="2"
                      className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Output
                    </label>
                    <textarea
                      {...register(`visibleTestCases.${index}.output`)}
                      rows="2"
                      className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                    Explanation
                  </label>
                  <input
                    {...register(`visibleTestCases.${index}.explanation`)}
                    className="w-full h-[36px] bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 text-[13px] text-[#E8E6E1] focus:outline-none"
                  />
                </div>
              </div>
            ))}
            {errors.visibleTestCases && (
              <p className="text-[12px] text-[#E5705F]">
                {errors.visibleTestCases.message}
              </p>
            )}
          </section>

          {/* Hidden Test Cases */}
          <section className="bg-[#111215] border border-[#24272D] rounded-[10px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#24272D] pb-3">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                Hidden test cases
              </h2>
              <button
                type="button"
                onClick={() => appendHidden({ input: "", output: "" })}
                className="h-[28px] px-2.5 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[12px] font-medium text-[#E8E6E1] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Add case</span>
              </button>
            </div>

            {hiddenFields.map((field, index) => (
              <div
                key={field.id}
                className="bg-[#0B0C0E] border border-[#24272D] p-4 rounded-[6px] space-y-3 relative"
              >
                <button
                  type="button"
                  onClick={() => removeHidden(index)}
                  aria-label="Remove hidden test case"
                  className="absolute top-3 right-3 text-[#7A7D84] hover:text-[#E5705F] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-6">
                  <div className="space-y-1">
                    <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Input
                    </label>
                    <textarea
                      {...register(`hiddenTestCases.${index}.input`)}
                      rows="2"
                      className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Output
                    </label>
                    <textarea
                      {...register(`hiddenTestCases.${index}.output`)}
                      rows="2"
                      className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
            {errors.hiddenTestCases && (
              <p className="text-[12px] text-[#E5705F]">
                {errors.hiddenTestCases.message}
              </p>
            )}
          </section>

          {/* Boilerplate Code */}
          <section className="bg-[#111215] border border-[#24272D] rounded-[10px] p-5 sm:p-6 space-y-4">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] border-b border-[#24272D] pb-3">
              Boilerplate code (all languages required)
            </h2>

            {boilerFields.map((field, index) => (
              <div
                key={field.id}
                className="bg-[#0B0C0E] border border-[#24272D] p-4 rounded-[6px] space-y-2.5"
              >
                <input
                  {...register(`boilerPlateCode.${index}.language`)}
                  readOnly
                  className="font-mono text-[12px] uppercase text-[#A3A5AB] bg-transparent focus:outline-none cursor-default"
                />
                <textarea
                  rows="4"
                  {...register(`boilerPlateCode.${index}.boilerPlate`)}
                  className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                />
              </div>
            ))}
            {errors.boilerPlateCode && (
              <p className="text-[12px] text-[#E5705F]">
                {errors.boilerPlateCode.message}
              </p>
            )}
          </section>

          {/* Reference Solution */}
          <section className="bg-[#111215] border border-[#24272D] rounded-[10px] p-5 sm:p-6 space-y-4">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] border-b border-[#24272D] pb-3">
              Reference solution (all languages required)
            </h2>

            {referenceFields.map((field, index) => (
              <div
                key={field.id}
                className="bg-[#0B0C0E] border border-[#24272D] p-4 rounded-[6px] space-y-2.5"
              >
                <input
                  {...register(`referenceSolution.${index}.language`)}
                  readOnly
                  className="font-mono text-[12px] uppercase text-[#A3A5AB] bg-transparent focus:outline-none cursor-default"
                />
                <textarea
                  rows="6"
                  {...register(`referenceSolution.${index}.code`)}
                  className="w-full bg-[#111215] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 py-2 text-[12.5px] font-mono text-[#E8E6E1] focus:outline-none"
                />
              </div>
            ))}
            {errors.referenceSolution && (
              <p className="text-[12px] text-[#E5705F]">
                {errors.referenceSolution.message}
              </p>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[38px] px-5 rounded-[6px] bg-[#C6F135] hover:bg-[#D6FF52] disabled:opacity-50 text-[#0B0C0E] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting && (
                <span className="inline-block w-3 h-3 rounded-full border border-[#0B0C0E]/30 border-t-[#0B0C0E] animate-spin" />
              )}
              <span>{isSubmitting ? "Submitting..." : "Create problem"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
