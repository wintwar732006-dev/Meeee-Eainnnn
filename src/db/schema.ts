import { boolean, date, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid, uniqueIndex } from "drizzle-orm/pg-core";

export const roleEnum=pgEnum("user_role",["student","admin"]);
export const categoryEnum=pgEnum("post_category",["announcement","hackathon","webinar","event","meetup","internship","volunteer"]);
export const actionEnum=pgEnum("post_action_type",["saved","applied"]);
export const users=pgTable("users",{
 id:text("id").primaryKey(),name:text("name").notNull(),email:text("email").notNull().unique(),
 role:roleEnum("role").notNull().default("student"),university:text("university").notNull().default(""),
 major:text("major").notNull().default(""),careerGoal:text("career_goal"),skills:jsonb("skills").$type<string[]>().notNull().default([]),
 currentStreak:integer("current_streak").notNull().default(0),lastCheckinAt:timestamp("last_checkin_at",{withTimezone:true}),
 checkinHistory:jsonb("checkin_history").$type<string[]>().notNull().default([]),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const posts=pgTable("posts",{
 id:uuid("id").defaultRandom().primaryKey(),title:text("title").notNull(),category:categoryEnum("category").notNull(),
 summary:text("summary").notNull(),organization:text("organization").notNull(),locationOrLink:text("location_or_link").notNull().default(""),
 eventDate:date("event_date"),deadline:date("deadline"),isPinned:boolean("is_pinned").notNull().default(false),
 requiredSkills:jsonb("required_skills").$type<string[]>().notNull().default([]),
 checklistTemplate:jsonb("checklist_template").$type<string[]>().notNull().default(["CV","Recommendation Letter","Essay"]),
 createdBy:text("created_by").notNull().references(()=>users.id,{onDelete:"restrict"}),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const userPostActions=pgTable("user_post_actions",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 postId:uuid("post_id").notNull().references(()=>posts.id,{onDelete:"cascade"}),actionType:actionEnum("action_type").notNull(),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
},t=>[uniqueIndex("user_post_action_unique").on(t.userId,t.postId,t.actionType)]);
export const quizResults=pgTable("quiz_results",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 recommendedCareers:jsonb("recommended_careers").$type<string[]>().notNull().default([]),selectedCareer:text("selected_career"),
 skillGaps:jsonb("skill_gaps").$type<string[]>().notNull().default([]),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const courses=pgTable("courses",{
 id:uuid("id").defaultRandom().primaryKey(),title:text("title").notNull(),description:text("description").notNull().default(""),
 skillTags:jsonb("skill_tags").$type<string[]>().notNull().default([]),resourceUrl:text("resource_url").notNull(),miniTaskPrompt:text("mini_task_prompt").notNull().default("")
});
export const userProjects=pgTable("user_projects",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 courseId:uuid("course_id").references(()=>courses.id,{onDelete:"set null"}),title:text("title").notNull(),submissionUrl:text("submission_url").notNull(),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const userXp=pgTable("user_xp",{
 userId:text("user_id").primaryKey().references(()=>users.id,{onDelete:"cascade"}),totalXp:integer("total_xp").notNull().default(0),
 level:text("level").notNull().default("Beginner"),unlockedPerks:jsonb("unlocked_perks").$type<string[]>().notNull().default([]),activeTheme:text("active_theme").notNull().default("default")
});
export const savedChecklists=pgTable("saved_checklists",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 postId:uuid("post_id").notNull().references(()=>posts.id,{onDelete:"cascade"}),itemsJson:jsonb("items_json").$type<{label:string;done:boolean}[]>().notNull().default([]),
 telegramRemind:boolean("telegram_remind").notNull().default(false),telegramChatId:text("telegram_chat_id"),
 telegramSentDays:jsonb("telegram_sent_days").$type<number[]>().notNull().default([]),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
},t=>[uniqueIndex("saved_checklists_user_post_unique").on(t.userId,t.postId)]);
export const mentorMessages=pgTable("mentor_messages",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 role:text("role").notNull(),content:text("content").notNull(),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const communityPosts=pgTable("community_posts",{
 id:uuid("id").defaultRandom().primaryKey(),userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 isAnonymous:boolean("is_anonymous").notNull().default(false),tags:jsonb("tags").$type<string[]>().notNull().default([]),
 content:text("content").notNull(),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const communityComments=pgTable("community_comments",{
 id:uuid("id").defaultRandom().primaryKey(),postId:uuid("post_id").notNull().references(()=>communityPosts.id,{onDelete:"cascade"}),
 userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),isAnonymous:boolean("is_anonymous").notNull().default(false),
 content:text("content").notNull(),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
});
export const buddyConnections=pgTable("buddy_connections",{
 id:uuid("id").defaultRandom().primaryKey(),requesterId:text("requester_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
 recipientId:text("recipient_id").notNull().references(()=>users.id,{onDelete:"cascade"}),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow()
},t=>[uniqueIndex("buddy_connection_pair_unique").on(t.requesterId,t.recipientId)]);
