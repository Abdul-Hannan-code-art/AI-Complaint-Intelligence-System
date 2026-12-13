export async function seedDatabase({ User, Complaint, hashPassword }) {
  let admin = await User.findOne({ email: 'admin@demo.com' });
  if (!admin) {
    admin = await User.create({
      name: 'Demo Admin',
      email: 'admin@demo.com',
      passwordHash: await hashPassword('Admin123!', 10),
      role: 'admin'
    });
  }

  let user = await User.findOne({ email: 'user@demo.com' });
  if (!user) {
    user = await User.create({
      name: 'Demo Student',
      email: 'user@demo.com',
      passwordHash: await hashPassword('User123!', 10),
      role: 'user'
    });
  }

  const currentCount = await Complaint.countDocuments();
  if (currentCount < 10000) {
    await Complaint.deleteMany({ seeded: true });
    const categories = ['IT & Network', 'Facilities', 'Academics', 'Transport', 'Security', 'Other'];
    const titles = [
      'WiFi not working in lab',
      'Broken classroom fan',
      'Exam result correction',
      'Bus route delay',
      'Library computer issue',
      'Water leakage near class'
    ];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];
    const statuses = ['Open', 'In Progress', 'Resolved', 'Rejected'];

    const docs = [];
    for (let i = 0; i < 10000; i++) {
      const category = categories[i % categories.length];
      docs.push({
        title: `${titles[i % titles.length]} #${i + 1}`,
        description: `Sample demonstration complaint number ${i + 1} for ${category}. This record is generated for pagination and query optimization testing.`,
        category,
        priority: priorities[i % priorities.length],
        status: statuses[i % statuses.length],
        department: category,
        createdBy: i % 2 ? user._id : admin._id,
        version: 0,
        createdAt: new Date(Date.now() - i * 60000),
        updatedAt: new Date(),
        seeded: true
      });

      if (docs.length === 1000) {
        await Complaint.collection.insertMany(docs);
        docs.length = 0;
      }
    }
    if (docs.length) {
      await Complaint.collection.insertMany(docs);
    }
  }

  const finalCount = await Complaint.countDocuments();
  console.log('Demo accounts ready; complaint records:', finalCount);
}
