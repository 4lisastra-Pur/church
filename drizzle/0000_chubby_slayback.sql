-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "church_access" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_service" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"desctiption" text NOT NULL,
	"worship_scedule_day" varchar(25) NOT NULL,
	"worship_scedule_time" time NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_log_activity" (
	"id" serial PRIMARY KEY NOT NULL,
	"table_name" text NOT NULL,
	"data" text NOT NULL,
	"action_onTable" text NOT NULL,
	"action_detail" text NOT NULL,
	"create_identity" text NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_access_detail" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"pseudo_code" text NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_minister" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_access_list" (
	"id" serial PRIMARY KEY NOT NULL,
	"access" integer NOT NULL,
	"access_detail" integer NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_user" (
	"idUser" serial PRIMARY KEY NOT NULL,
	"nij" varchar(15) NOT NULL,
	"call_sign" text,
	"full_name" text NOT NULL,
	"place_birt" text,
	"date_birt" date,
	"addres" text,
	"phone_number" varchar(15),
	"wa" boolean DEFAULT false NOT NULL,
	"sosial_media" text,
	"guest" boolean DEFAULT false NOT NULL,
	"guest_from" text,
	"guest_desctiption" text,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"password" text
);
--> statement-breakpoint
CREATE TABLE "church_teaching_material" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_scedule" integer NOT NULL,
	"theme" text NOT NULL,
	"teaching_material" jsonb NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp NOT NULL,
	"active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_song" (
	"id" serial PRIMARY KEY NOT NULL,
	"song" jsonb NOT NULL,
	"category" text NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp NOT NULL,
	"active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_service_scedule_detail" (
	"id" serial PRIMARY KEY NOT NULL,
	"service" integer NOT NULL,
	"scedule" date NOT NULL,
	"teaching materials" integer NOT NULL,
	"announcement" text NOT NULL,
	"link_live_record" text NOT NULL,
	"attendee_count" integer NOT NULL,
	"offering_amount" double precision NOT NULL,
	"tithe_amount" double precision NOT NULL,
	"note" text,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_praise_and_worship" (
	"id" serial PRIMARY KEY NOT NULL,
	"song" integer NOT NULL,
	"service_scedule" integer NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp NOT NULL,
	"active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_minister_detail" (
	"id" integer PRIMARY KEY NOT NULL,
	"service" integer NOT NULL,
	"idUser" integer NOT NULL,
	"minister" integer NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_minister_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_scedule" integer NOT NULL,
	"minister_detail" integer NOT NULL,
	"create_idUser" integer NOT NULL,
	"create_at" timestamp NOT NULL,
	"active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_access_user" (
	"id" serial PRIMARY KEY NOT NULL,
	"idUser" integer NOT NULL,
	"access" integer NOT NULL,
	"create_idUSer" integer NOT NULL,
	"create_at" timestamp DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "church_access_list" ADD CONSTRAINT "church_access_list_access_foreign" FOREIGN KEY ("access") REFERENCES "public"."church_access"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_access_list" ADD CONSTRAINT "church_access_list_access_detail_foreign" FOREIGN KEY ("access_detail") REFERENCES "public"."church_access_detail"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_teaching_material" ADD CONSTRAINT "church_teaching_material_service_scedule_foreign" FOREIGN KEY ("service_scedule") REFERENCES "public"."church_service_scedule_detail"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_service_scedule_detail" ADD CONSTRAINT "church_service_scedule_detail_service_foreign" FOREIGN KEY ("service") REFERENCES "public"."church_service"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_praise_and_worship" ADD CONSTRAINT "church_praise_and_worship_service_scedule_foreign" FOREIGN KEY ("service_scedule") REFERENCES "public"."church_service_scedule_detail"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_praise_and_worship" ADD CONSTRAINT "church_praise_and_worship_song_foreign" FOREIGN KEY ("song") REFERENCES "public"."church_song"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_minister_detail" ADD CONSTRAINT "church_minister_detail_iduser_foreign" FOREIGN KEY ("idUser") REFERENCES "public"."church_user"("idUser") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_minister_detail" ADD CONSTRAINT "church_minister_detail_minister_foreign" FOREIGN KEY ("minister") REFERENCES "public"."church_minister"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_minister_detail" ADD CONSTRAINT "church_minister_detail_service_foreign" FOREIGN KEY ("service") REFERENCES "public"."church_service"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_minister_schedule" ADD CONSTRAINT "church_minister_schedule_minister_detail_foreign" FOREIGN KEY ("minister_detail") REFERENCES "public"."church_minister_detail"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_minister_schedule" ADD CONSTRAINT "church_minister_schedule_service_scedule_foreign" FOREIGN KEY ("service_scedule") REFERENCES "public"."church_service_scedule_detail"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_access_user" ADD CONSTRAINT "church_access_user_iduser_foreign" FOREIGN KEY ("idUser") REFERENCES "public"."church_user"("idUser") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_access_user" ADD CONSTRAINT "church_access_user_access_foreign" FOREIGN KEY ("access") REFERENCES "public"."church_access"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier" text_ops);--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id" text_ops);--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id" text_ops);
*/