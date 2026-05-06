import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PEOPLE = [
  { name: "Alex Chen", email: "alex@demo.app", emoji: "🦊", color: "#7c3aed" },
  { name: "Riley Park", email: "riley@demo.app", emoji: "🐼", color: "#ec4899" },
  { name: "Jordan Vega", email: "jordan@demo.app", emoji: "🐙", color: "#0ea5e9" },
  { name: "Sam Okafor", email: "sam@demo.app", emoji: "🐝", color: "#f59e0b" },
  { name: "Casey Lee", email: "casey@demo.app", emoji: "🦄", color: "#10b981" },
];

function code(len = 7) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++)
    s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

async function main() {
  await prisma.message.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.dateOption.deleteMany();
  await prisma.outing.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.group.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password", 10);
  const users = await Promise.all(
    PEOPLE.map((p) =>
      prisma.user.create({
        data: { ...p, passwordHash: password },
      })
    )
  );
  const [alex, riley, jordan, sam, casey] = users;

  const cinema = await prisma.group.create({
    data: {
      name: "Sunday Cinema Club",
      emoji: "🎬",
      color: "#7c3aed",
      inviteCode: code(),
      memberships: {
        create: [
          { userId: alex.id, role: "owner" },
          { userId: riley.id },
          { userId: jordan.id },
          { userId: casey.id },
        ],
      },
    },
  });

  const climbers = await prisma.group.create({
    data: {
      name: "Wall Crushers",
      emoji: "🧗",
      color: "#10b981",
      inviteCode: code(),
      memberships: {
        create: [
          { userId: riley.id, role: "owner" },
          { userId: alex.id },
          { userId: sam.id },
        ],
      },
    },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(19, 0, 0, 0);

  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  inThreeDays.setHours(19, 30, 0, 0);

  const inFiveDays = new Date();
  inFiveDays.setDate(inFiveDays.getDate() + 5);
  inFiveDays.setHours(20, 0, 0, 0);

  const inEightDays = new Date();
  inEightDays.setDate(inEightDays.getDate() + 8);
  inEightDays.setHours(11, 0, 0, 0);

  // Polling outing
  const movieNight = await prisma.outing.create({
    data: {
      groupId: cinema.id,
      proposerId: alex.id,
      title: "Dune: Part Three opening night",
      description:
        "Tickets are flexible, just pick a date. Dinner before at the noodle place if there's time.",
      location: "Lumina Theatres",
      status: "polling",
      options: {
        create: [
          { startsAt: tomorrow, endsAt: new Date(+tomorrow + 3 * 60 * 60 * 1000) },
          { startsAt: inThreeDays, endsAt: new Date(+inThreeDays + 3 * 60 * 60 * 1000) },
          { startsAt: inFiveDays, endsAt: new Date(+inFiveDays + 3 * 60 * 60 * 1000) },
        ],
      },
    },
    include: { options: true },
  });

  await prisma.vote.createMany({
    data: [
      { dateOptionId: movieNight.options[0].id, userId: alex.id, response: "yes" },
      { dateOptionId: movieNight.options[0].id, userId: riley.id, response: "no" },
      { dateOptionId: movieNight.options[0].id, userId: jordan.id, response: "maybe" },
      { dateOptionId: movieNight.options[1].id, userId: alex.id, response: "yes" },
      { dateOptionId: movieNight.options[1].id, userId: riley.id, response: "yes" },
      { dateOptionId: movieNight.options[1].id, userId: jordan.id, response: "yes" },
      { dateOptionId: movieNight.options[1].id, userId: casey.id, response: "maybe" },
      { dateOptionId: movieNight.options[2].id, userId: alex.id, response: "maybe" },
      { dateOptionId: movieNight.options[2].id, userId: jordan.id, response: "yes" },
    ],
  });

  await prisma.message.createMany({
    data: [
      {
        outingId: movieNight.id,
        userId: alex.id,
        content: "Throwing this out — pick whichever night works!",
      },
      {
        outingId: movieNight.id,
        userId: riley.id,
        content: "Wednesday is a hard no, sorry 😔",
      },
      {
        outingId: movieNight.id,
        userId: jordan.id,
        content: "Friday looks great. I can grab tickets early.",
      },
    ],
  });

  // Confirmed outing
  const climb = await prisma.outing.create({
    data: {
      groupId: climbers.id,
      proposerId: riley.id,
      title: "Bouldering at Vertical Lab",
      description: "Easy session, then ramen 🍜",
      location: "Vertical Lab — Mission",
      status: "confirmed",
      finalDate: inEightDays,
      finalEndDate: new Date(+inEightDays + 2 * 60 * 60 * 1000),
      options: {
        create: [
          {
            startsAt: inEightDays,
            endsAt: new Date(+inEightDays + 2 * 60 * 60 * 1000),
          },
        ],
      },
    },
    include: { options: true },
  });

  await prisma.vote.createMany({
    data: [
      { dateOptionId: climb.options[0].id, userId: riley.id, response: "yes" },
      { dateOptionId: climb.options[0].id, userId: alex.id, response: "yes" },
      { dateOptionId: climb.options[0].id, userId: sam.id, response: "yes" },
    ],
  });

  await prisma.message.create({
    data: {
      outingId: climb.id,
      userId: sam.id,
      content: "Locked in. I'll bring extra chalk.",
    },
  });

  console.log(
    `\nSeeded.\n  Sign in as any of:\n${PEOPLE.map(
      (p) => `    ${p.email}  /  password`
    ).join("\n")}\n`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
