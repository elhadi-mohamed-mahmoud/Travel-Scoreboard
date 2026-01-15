import "dotenv/config";
import { db } from "../server/db";
import { users } from "../shared/models/auth";
import { eq, or } from "drizzle-orm";

async function seedAdminUser() {
  try {
    console.log("Seeding admin user...");

    const adminData = {
      firstName: "SupportAdmin",
      email: "supportadmin@confortvoyage.com",
      phone: "+12345678990",
      isAdmin: true,
      isVerified: true,
      language: "en",
      score: 0,
      travelCount: 0,
    };

    // Check if admin user already exists by email or phone
    const existingUser = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.email, adminData.email),
          eq(users.phone, adminData.phone)
        )
      )
      .limit(1);

    if (existingUser.length > 0) {
      // Update existing user to ensure they're an admin
      const [updated] = await db
        .update(users)
        .set({
          ...adminData,
          updatedAt: new Date(),
        })
        .where(
          or(
            eq(users.email, adminData.email),
            eq(users.phone, adminData.phone)
          )
        )
        .returning();
      
      console.log("Admin user already exists. Updated:", {
        id: updated.id,
        email: updated.email,
        phone: updated.phone,
        isAdmin: updated.isAdmin,
      });
    } else {
      // Create new admin user
      const [newUser] = await db
        .insert(users)
        .values(adminData)
        .returning();

      console.log("Admin user created successfully:", {
        id: newUser.id,
        firstName: newUser.firstName,
        email: newUser.email,
        phone: newUser.phone,
        isAdmin: newUser.isAdmin,
      });
    }

    console.log("Seed completed!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin user:", error);
    process.exit(1);
  }
}

seedAdminUser();
