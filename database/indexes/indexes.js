export async function applyIndexes(db) {
  const complaints = db.collection('complaints');
  await complaints.createIndex({ status: 1 });
  await complaints.createIndex({ category: 1, priority: 1, createdAt: -1 });
  await complaints.createIndex({ createdBy: 1, createdAt: -1 });
  console.log('Single-field and compound indexes created on complaints collection.');
}
