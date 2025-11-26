import { faker } from '@faker-js/faker';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
}

const adapter = new PrismaBetterSqlite3({
  url: './prisma/dev.db',
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const users = Array.from({ length: 10 }).map(() => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    bio: faker.lorem.sentence(),
    avatar: faker.image.avatar(),
    password: faker.internet.password(),
  }));

  await prisma.user.createMany({ data: users });

  const posts = Array.from({ length: 40 }).map(() => ({
    title: faker.lorem.sentence(),
    slug: generateSlug(faker.lorem.sentence()),
    thumbnail: faker.image.url(),
    authorId: faker.number.int({ min: 1, max: 10 }),
    published: true,
  }));

  const comments = Array.from({ length: 20 }).map(() => ({
    content: faker.lorem.sentence(),
    authorId: faker.number.int({ min: 1, max: 10 }),
  }));

  await Promise.all(
    posts.map(
      async (post) =>
        await prisma.post.create({
          data: {
            ...post,
            comments: {
              createMany: {
                data: comments,
              },
            },
          },
        }),
    ),
  );

  console.log('Seeding complete');
}

main()
  .then(() => {
    void prisma.$disconnect();
    process.exit(0);
  })
  .catch((e) => {
    void prisma.$disconnect();
    console.error(e);
    process.exit(1);
  });
