CREATE TYPE "public"."test_kind" AS ENUM('design', 'class');--> statement-breakpoint
ALTER TABLE "tests" ADD COLUMN "kind" "test_kind" DEFAULT 'class' NOT NULL;--> statement-breakpoint
ALTER TABLE "tests" ADD COLUMN "source_design_test_id" uuid;--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_source_design_test_id_tests_id_fk" FOREIGN KEY ("source_design_test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tests_kind_idx" ON "tests" USING btree ("kind");--> statement-breakpoint
CREATE INDEX "tests_source_design_idx" ON "tests" USING btree ("source_design_test_id");--> statement-breakpoint
UPDATE "tests" SET "kind" = 'design' WHERE "status" = 'draft';--> statement-breakpoint
DO $$
DECLARE
  class_test RECORD;
  design_id uuid;
  new_code text;
  new_question_id uuid;
  new_sub_id uuid;
  obj RECORD;
  th RECORD;
  sub RECORD;
BEGIN
  FOR class_test IN SELECT * FROM tests WHERE kind = 'class' ORDER BY created_at LOOP
    LOOP
      new_code := upper(substr(md5(random()::text || clock_timestamp()::text || class_test.id::text), 1, 8));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM tests WHERE code = new_code);
    END LOOP;

    design_id := gen_random_uuid();

    INSERT INTO tests (
      id, code, name, subject_id, class_id, term, week, type, kind, status,
      source_design_test_id, created_by_id, question_count, time_limit_seconds,
      assigned_at, expires_at, instructions, settings
    )
    SELECT
      design_id, new_code, name, subject_id, class_id, term, week, type,
      'design', 'draft', NULL, created_by_id, question_count,
      time_limit_seconds, NULL, NULL, instructions, settings
    FROM tests
    WHERE id = class_test.id;

    INSERT INTO passages (test_id, position, title, content)
    SELECT design_id, position, title, content
    FROM passages
    WHERE test_id = class_test.id;

    FOR obj IN
      SELECT * FROM objective_questions
      WHERE test_id = class_test.id
      ORDER BY position
    LOOP
      new_question_id := gen_random_uuid();
      INSERT INTO objective_questions (
        id, test_id, position, mode, prompt, gap_prompt, underline_text,
        image_url, marks
      )
      VALUES (
        new_question_id, design_id, obj.position, obj.mode, obj.prompt,
        obj.gap_prompt, obj.underline_text, obj.image_url, obj.marks
      );

      INSERT INTO objective_question_options (
        question_id, position, label, is_correct
      )
      SELECT new_question_id, position, label, is_correct
      FROM objective_question_options
      WHERE question_id = obj.id;
    END LOOP;

    FOR th IN
      SELECT * FROM theory_questions
      WHERE test_id = class_test.id
      ORDER BY position
    LOOP
      new_question_id := gen_random_uuid();
      INSERT INTO theory_questions (
        id, test_id, position, prompt, image_url, marks
      )
      VALUES (
        new_question_id, design_id, th.position, th.prompt, th.image_url,
        th.marks
      );

      FOR sub IN
        SELECT * FROM theory_sub_questions
        WHERE question_id = th.id
        ORDER BY position
      LOOP
        new_sub_id := gen_random_uuid();
        INSERT INTO theory_sub_questions (
          id, question_id, position, prompt, image_url, multiline, marks
        )
        VALUES (
          new_sub_id, new_question_id, sub.position, sub.prompt,
          sub.image_url, sub.multiline, sub.marks
        );

        INSERT INTO theory_nested_questions (
          sub_question_id, position, prompt, image_url, marks
        )
        SELECT new_sub_id, position, prompt, image_url, marks
        FROM theory_nested_questions
        WHERE sub_question_id = sub.id;
      END LOOP;
    END LOOP;

    UPDATE tests
    SET source_design_test_id = design_id
    WHERE id = class_test.id;
  END LOOP;
END $$;