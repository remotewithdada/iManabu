import { describe, expect, it } from "vitest";
import { createMemoryBackend } from "../../../src/repositories/memory";

describe("development seed", () => {
  it("creates the documented minimal school context", async () => {
    const backend = createMemoryBackend();
    expect(backend.seed.teachers).toHaveLength(1);
    expect(backend.seed.teachers[0]?.displayName).toBe("Teacher Hidemi");
    expect(backend.seed.students).toHaveLength(3);
    expect(backend.seed.courses[0]).toMatchObject({ name: "Japanese Beginner", language: "ja", status: "active" });
    expect(backend.seed.lessons[0]).toMatchObject({ status: "published", courseId: backend.seed.courses[0]?.courseId });
    expect(backend.seed.sessions[0]).toMatchObject({ status: "live", lessonId: backend.seed.lessons[0]?.lessonId });
    expect(backend.seed.enrollments[0]).toMatchObject({ status: "active", courseId: backend.seed.courses[0]?.courseId });
    expect(backend.seed.attendance[0]).toMatchObject({ status: "expected", enrollmentId: backend.seed.enrollments[0]?.enrollmentId });
    expect(await backend.repositories.students.findAll()).toHaveLength(3);
  });
});
