"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    const hashedPassword = await bcryptjs_1.default.hash('admin123', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@drimlink.com' },
        update: {},
        create: {
            email: 'admin@drimlink.com',
            username: 'admin',
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'User',
            isVerified: true,
            role: client_1.UserRole.ADMIN,
        },
    });
    const userPassword = await bcryptjs_1.default.hash('user123', 12);
    const user = await prisma.user.upsert({
        where: { email: 'user@drimlink.com' },
        update: {},
        create: {
            email: 'user@drimlink.com',
            username: 'testuser',
            password: userPassword,
            firstName: 'Test',
            lastName: 'User',
            isVerified: true,
            role: client_1.UserRole.USER,
        },
    });
    const categories = await Promise.all([
        prisma.category.upsert({
            where: { slug: 'technology' },
            update: {},
            create: {
                name: 'Technology',
                slug: 'technology',
                description: 'Posts about technology and innovation',
            },
        }),
        prisma.category.upsert({
            where: { slug: 'lifestyle' },
            update: {},
            create: {
                name: 'Lifestyle',
                slug: 'lifestyle',
                description: 'Posts about lifestyle and personal development',
            },
        }),
    ]);
    const tags = await Promise.all([
        prisma.tag.upsert({
            where: { slug: 'javascript' },
            update: {},
            create: {
                name: 'JavaScript',
                slug: 'javascript',
            },
        }),
        prisma.tag.upsert({
            where: { slug: 'react' },
            update: {},
            create: {
                name: 'React',
                slug: 'react',
            },
        }),
        prisma.tag.upsert({
            where: { slug: 'nodejs' },
            update: {},
            create: {
                name: 'Node.js',
                slug: 'nodejs',
            },
        }),
    ]);
    const post = await prisma.post.create({
        data: {
            title: 'Welcome to DrimLink',
            content: 'This is a sample post to demonstrate the functionality of our platform.',
            slug: 'welcome-to-drimlink',
            published: true,
            featured: true,
            authorId: admin.id,
            categories: {
                create: [
                    { categoryId: categories[0].id },
                ],
            },
            tags: {
                create: [
                    { tagId: tags[0].id },
                    { tagId: tags[1].id },
                ],
            },
        },
    });
    console.log('✅ Database seeding completed!');
    console.log('👤 Admin user created:', admin.email);
    console.log('👤 Test user created:', user.email);
    console.log('📝 Sample post created:', post.title);
}
main()
    .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map