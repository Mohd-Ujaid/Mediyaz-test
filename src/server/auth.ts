import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { escapeHtml } from "@/lib/sanitize";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  (process.env.NODE_ENV === "production"
    ? (() => {
        throw new Error("CRITICAL: MONGODB_URI environment variable is not set.");
      })()
    : "mongodb://127.0.0.1:27017/mediyaz");

let client: MongoClient;

if (!(global as any)._mongoClient) {
  (global as any)._mongoClient = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
    minPoolSize: 1,
  });
}
client = (global as any)._mongoClient;

const db = client.db();

const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  throw new Error(
    "CRITICAL: BETTER_AUTH_SECRET environment variable is not set. " +
    "The application cannot start securely without it. Add it to your .env.local file."
  );
}

export const auth = betterAuth({
    secret: authSecret,
    advanced: {
      cookiePrefix: "mediyaz-admin",
    },
    trustedOrigins: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://192.168.1.6:3000",
      "http://192.168.1.6:3001",
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ],

    database: mongodbAdapter(db),
    plugins: [],
    user: {
        modelName: "users",
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "EMPLOYEE",
                input: false, // Security: Never allow client injection of role
            },
            status: {
                type: "string",
                required: false,
                defaultValue: "PENDING",
                input: false, // Security: Never allow client injection of status
            },
            department: {
                type: "string",
                required: false,
                defaultValue: "Clinical Operations",
            },
            designation: {
                type: "string",
                required: false,
                input: false,
            },
            permissions: {
                type: "string[]",
                required: false,
                defaultValue: ["VIEW_DASHBOARD"],
                input: false, // Security: Never allow client injection of permissions
            },
            twoFactorEnabled: {
                type: "boolean",
                required: false,
                defaultValue: false,
            },
            loginPortal: {
                type: "string",
                required: false,
            },
            avatar: {
                type: "string",
                required: false,
            }
        }
    },
    session: {
        modelName: "sessions",
    },
    account: {
        modelName: "accounts",
    },
    verification: {
        modelName: "verifications",
    },
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        sendResetPassword: async ({ user, url }) => {
            // Import here to avoid circular dependencies
            const { sendEmail } = await import("@/features/email/services/email.service");
            const safeName = escapeHtml(user.name || "User");
            await sendEmail({
                to: user.email,
                subject: "Mediyaz Portal: Password Reset Request",
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px;">
                        <h2 style="color: #0f172a; margin-bottom: 16px;">Password Reset Request</h2>
                        <p style="color: #475569; margin-bottom: 16px;">
                            Hello ${safeName},<br/><br/>
                             We received a request to reset the password for your Mediyaz portal account.
                        </p>
                        <div style="text-align: center; margin: 32px 0;">
                            <a href="${url}" style="background-color: #2F4F57; color: #ffffff; font-weight: bold; font-size: 14px; text-decoration: none; padding: 14px 28px; border-radius: 8px; display: inline-block;">
                                Reset My Password
                            </a>
                        </div>
                        <p style="color: #94a3b8; font-size: 12px;">
                            This link expires in 1 hour. If you did not request a password reset, please ignore this email — your account remains secure.
                        </p>
                        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">
                            — Mediyaz Operations Team
                        </p>
                    </div>
                `,
            });
        },
    },
});

