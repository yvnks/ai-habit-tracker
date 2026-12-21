ALTER TABLE "entries" RENAME COLUMN "user_id" TO "habit_id";--> statement-breakpoint
ALTER TABLE "entries" RENAME CONSTRAINT "entries_user_id_habits_id_fk" TO "entries_habit_id_habits_id_fk";--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_habit_completion_unique" UNIQUE("habit_id","completion_date");--> statement-breakpoint
ALTER TABLE "tags" ADD CONSTRAINT "tags_pkey" PRIMARY KEY("id");--> statement-breakpoint
ALTER TABLE "tags" DROP CONSTRAINT "tags_id_unique";--> statement-breakpoint
ALTER TABLE "habitTags" RENAME TO "habit_tags";--> statement-breakpoint
ALTER TABLE "habit_tags" RENAME CONSTRAINT "habitTags_habit_id_habits_id_fk" TO "habit_tags_habit_id_habits_id_fk";--> statement-breakpoint
ALTER TABLE "habit_tags" RENAME CONSTRAINT "habitTags_tag_id_tags_id_fk" TO "habit_tags_tag_id_tags_id_fk";--> statement-breakpoint
ALTER TABLE "habit_tags" DROP COLUMN "id";--> statement-breakpoint
ALTER TABLE "habit_tags" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "habit_tags" ADD CONSTRAINT "habit_tags_habit_id_tag_id_pk" PRIMARY KEY("habit_id","tag_id");
