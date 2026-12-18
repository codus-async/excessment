CREATE TYPE "public"."question_mode" AS ENUM('standard', 'gap', 'rich');--> statement-breakpoint
CREATE TYPE "public"."test_status" AS ENUM('draft', 'pending_approval', 'approved', 'ongoing', 'completed', 'archived');--> statement-breakpoint
CREATE TYPE "public"."test_type" AS ENUM('objective', 'theory');--> statement-breakpoint
CREATE TABLE "classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "classes_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "objective_question_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"label" text NOT NULL,
	"is_correct" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "objective_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"test_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"mode" "question_mode" DEFAULT 'standard' NOT NULL,
	"prompt" text DEFAULT '' NOT NULL,
	"gap_prompt" text DEFAULT '' NOT NULL,
	"underline_text" varchar(240) DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"marks" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "passages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"test_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"title" varchar(160) DEFAULT '' NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"code" varchar(24) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subjects_name_unique" UNIQUE("name"),
	CONSTRAINT "subjects_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "tests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(16) NOT NULL,
	"name" varchar(200) NOT NULL,
	"subject_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"term" integer DEFAULT 1 NOT NULL,
	"week" varchar(40) NOT NULL,
	"type" "test_type" NOT NULL,
	"status" "test_status" DEFAULT 'draft' NOT NULL,
	"created_by_id" uuid NOT NULL,
	"question_count" integer DEFAULT 0 NOT NULL,
	"time_limit_seconds" integer DEFAULT 2700 NOT NULL,
	"assigned_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"instructions" text DEFAULT '' NOT NULL,
	"settings" jsonb DEFAULT '{"animate":true,"autosave":true,"clockBehavior":"pause","gradeSaving":"always","gradeThreshold":50,"allowRetries":0,"resultsVisibility":"detailed","navigation":"backward","canChangeAnswers":true,"progressDisplay":"complete","level":3,"order":"random","useAsDefault":false}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tests_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "theory_nested_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sub_question_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"prompt" text NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"marks" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theory_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"test_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"prompt" text NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"marks" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theory_sub_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"prompt" text NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"multiline" boolean DEFAULT false NOT NULL,
	"marks" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "objective_question_options" ADD CONSTRAINT "objective_question_options_question_id_objective_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."objective_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "objective_questions" ADD CONSTRAINT "objective_questions_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "passages" ADD CONSTRAINT "passages_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theory_nested_questions" ADD CONSTRAINT "theory_nested_questions_sub_question_id_theory_sub_questions_id_fk" FOREIGN KEY ("sub_question_id") REFERENCES "public"."theory_sub_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theory_questions" ADD CONSTRAINT "theory_questions_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theory_sub_questions" ADD CONSTRAINT "theory_sub_questions_question_id_theory_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."theory_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "objective_question_options_question_position_uq" ON "objective_question_options" USING btree ("question_id","position");--> statement-breakpoint
CREATE INDEX "objective_question_options_question_idx" ON "objective_question_options" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "objective_questions_test_position_idx" ON "objective_questions" USING btree ("test_id","position");--> statement-breakpoint
CREATE INDEX "passages_test_position_idx" ON "passages" USING btree ("test_id","position");--> statement-breakpoint
CREATE INDEX "tests_created_by_idx" ON "tests" USING btree ("created_by_id");--> statement-breakpoint
CREATE INDEX "tests_class_term_idx" ON "tests" USING btree ("class_id","term");--> statement-breakpoint
CREATE INDEX "tests_subject_idx" ON "tests" USING btree ("subject_id");--> statement-breakpoint
CREATE INDEX "tests_status_idx" ON "tests" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "theory_nested_questions_sub_position_uq" ON "theory_nested_questions" USING btree ("sub_question_id","position");--> statement-breakpoint
CREATE INDEX "theory_nested_questions_sub_idx" ON "theory_nested_questions" USING btree ("sub_question_id");--> statement-breakpoint
CREATE INDEX "theory_questions_test_position_idx" ON "theory_questions" USING btree ("test_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "theory_sub_questions_question_position_uq" ON "theory_sub_questions" USING btree ("question_id","position");--> statement-breakpoint
CREATE INDEX "theory_sub_questions_question_idx" ON "theory_sub_questions" USING btree ("question_id");