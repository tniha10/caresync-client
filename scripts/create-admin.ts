// Run with: npm run create-admin -- <email> <STRONG_PASSWORD> <ADMIN_SETUP_KEY> [name]
import { loadEnvConfig } from "@next/env";

async function createAdmin() {
  // Next.js normally loads .env.local itself, but this standalone script must do it.
  loadEnvConfig(process.cwd());

  const [{ MongoClient }, { auth }] = await Promise.all([
    import("mongodb"),
    import("../src/lib/auth"),
  ]);

  const [, , email, password, setupKey, adminName] = process.argv;

  if (!email || !password || !setupKey) {
    throw new Error(
      "Usage: npm run create-admin -- <email> <STRONG_PASSWORD> <ADMIN_SETUP_KEY> [name]"
    );
  }

  if (!process.env.ADMIN_SETUP_KEY || setupKey !== process.env.ADMIN_SETUP_KEY) {
    throw new Error("Invalid ADMIN_SETUP_KEY. Admin creation was refused.");
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from .env.local.");
  }

  if (password.length < 12) {
    throw new Error("Admin password must be at least 12 characters.");
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error("Admin password must include uppercase, lowercase and a number.");
  }

  const result = await auth.api.signUpEmail({
    body: {
      name: adminName?.trim() || "CareSync Administrator",
      email,
      password,
    },
  });

  if (!result?.user?.id) {
    throw new Error("Could not create the admin user.");
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();

    const updateResult = await client
      .db(process.env.MONGODB_DB_NAME || undefined)
      .collection("users")
      .updateOne(
        { _id: result.user.id },
        { $set: { role: "admin", isBlocked: false } }
      );

    if (updateResult.matchedCount === 0) {
      throw new Error("Admin role update failed. Check the user ID format in MongoDB.");
    }
  } finally {
    await client.close();
  }

  console.log(`CareSync admin account created for ${email}`);
}

createAdmin().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
