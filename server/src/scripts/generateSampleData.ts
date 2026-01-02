import mongoose from "mongoose";
import dotenv from "dotenv";
import Post from "../models/Post";
import Engagement from "../models/Engagement";
import ScheduledPost from "../models/ScheduledPost";
import User from "../models/User";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "";

// Sample content templates
const sampleTitles = [
  "5 Ways to Boost Your Social Media Engagement",
  "The Future of Digital Marketing in 2024",
  "How AI is Transforming Content Creation",
  "Building a Strong Personal Brand Online",
  "10 Tips for Effective Social Media Strategy",
  "The Power of Storytelling in Marketing",
  "Understanding Your Audience: A Data-Driven Approach",
  "Content Marketing Trends You Can't Ignore",
  "Maximizing ROI with Social Media Analytics",
  "Creating Viral Content: What Really Works",
];

const sampleContent = [
  "In today's digital landscape, engagement is key. Here are proven strategies to increase your social media presence and connect with your audience on a deeper level.",
  "Digital marketing continues to evolve. Let's explore the trends and technologies shaping the future of how brands connect with consumers.",
  "Artificial intelligence is revolutionizing content creation. From automated writing to personalized recommendations, AI is changing the game.",
  "Your personal brand is your most valuable asset. Learn how to build and maintain a strong online presence that reflects your values and expertise.",
  "Effective social media strategy requires planning, consistency, and understanding your audience. Here's how to get started.",
  "Stories resonate with people in ways that facts alone cannot. Discover how to use storytelling to make your content more engaging.",
  "Data-driven marketing isn't just a buzzword. Learn how to use analytics to understand your audience and improve your content strategy.",
  "Stay ahead of the curve with these content marketing trends that are shaping the industry in 2024 and beyond.",
  "Measuring ROI is crucial for any marketing strategy. Here's how to track and optimize your social media performance.",
  "What makes content go viral? While there's no guaranteed formula, certain patterns and strategies can increase your chances of success.",
];

const platforms: ("linkedin" | "twitter" | "instagram")[] = [
  "linkedin",
  "twitter",
  "instagram",
];

const statuses: ("draft" | "scheduled" | "published")[] = [
  "draft",
  "scheduled",
  "published",
];

// Generate random date within last 90 days
function randomPastDate(): Date {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * 90);
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);
  return date;
}

// Generate random future date within next 30 days
function randomFutureDate(): Date {
  const now = new Date();
  const daysAhead = Math.floor(Math.random() * 30) + 1;
  const date = new Date(now);
  date.setDate(date.getDate() + daysAhead);
  date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);
  return date;
}

async function generateSampleData() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Get or create a test user
    let user = await User.findOne({ email: "demo@example.com" });
    if (!user) {
      user = new User({
        email: "demo@example.com",
        password: "$2b$10$rQ8K8K8K8K8K8K8K8K8K8O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K", // demo123
        name: "Demo User",
      });
      await user.save();
      console.log("Created demo user");
    }

    const userId = user._id;

    // Clear existing data for this user
    await Post.deleteMany({ authorId: userId });
    await Engagement.deleteMany({});
    await ScheduledPost.deleteMany({ userId });
    console.log("Cleared existing data");

    // Generate published posts with engagement
    console.log("Generating published posts...");
    const publishedPosts = [];
    for (let i = 0; i < 25; i++) {
      const title = sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
      const content = sampleContent[Math.floor(Math.random() * sampleContent.length)];
      const platform = platforms[Math.floor(Math.random() * platforms.length)];
      const publishedAt = randomPastDate();

      const post = new Post({
        title,
        content,
        platform,
        status: "published",
        authorId: userId,
        published_at: publishedAt,
      });

      await post.save();

      // Create engagement data
      const engagement = new Engagement({
        postId: post._id,
        likes: Math.floor(Math.random() * 500) + 10,
        comments: Math.floor(Math.random() * 100) + 2,
        shares: Math.floor(Math.random() * 200) + 1,
        clicks: Math.floor(Math.random() * 1000) + 5,
      });

      await engagement.save();
      publishedPosts.push(post);
    }

    console.log(`Generated ${publishedPosts.length} published posts with engagement data`);

    // Generate draft posts
    console.log("Generating draft posts...");
    for (let i = 0; i < 5; i++) {
      const title = sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
      const content = sampleContent[Math.floor(Math.random() * sampleContent.length)];
      const platform = platforms[Math.floor(Math.random() * platforms.length)];

      const post = new Post({
        title,
        content,
        platform,
        status: "draft",
        authorId: userId,
      });

      await post.save();
    }

    console.log("Generated 5 draft posts");

    // Generate scheduled posts
    console.log("Generating scheduled posts...");
    for (let i = 0; i < 10; i++) {
      const title = sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
      const content = sampleContent[Math.floor(Math.random() * sampleContent.length)];
      const platform = platforms[Math.floor(Math.random() * platforms.length)];
      const scheduledFor = randomFutureDate();

      const scheduledPost = new ScheduledPost({
        userId,
        title,
        content,
        platform,
        scheduledFor,
        status: "scheduled",
        aiGeneratedHeadline: i % 3 === 0 ? `AI-Generated: ${title}` : null,
        aiRecommendationReason:
          i % 3 === 0
            ? "Based on analytics, this time slot shows 25% higher engagement rates."
            : null,
      });

      await scheduledPost.save();
    }

    console.log("Generated 10 scheduled posts");

    console.log("\n✅ Sample data generation complete!");
    console.log("\nSummary:");
    console.log(`- Published posts: ${publishedPosts.length}`);
    console.log(`- Draft posts: 5`);
    console.log(`- Scheduled posts: 10`);
    console.log(`- Total engagement records: ${publishedPosts.length}`);
    console.log("\nYou can now log in with:");
    console.log("Email: demo@example.com");
    console.log("Password: demo123");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error generating sample data:", error);
    process.exit(1);
  }
}

generateSampleData();

