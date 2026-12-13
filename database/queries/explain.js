export async function runExplainBenchmark(db) {
  const complaints = db.collection('complaints');
  await complaints.dropIndex('status_1').catch(() => {});

  const query = { status: 'Open' };

  const before = await complaints.find(query).explain('executionStats');
  console.log('BEFORE INDEX (COLLSCAN):', {
    stage: before.executionStats.executionStages?.stage,
    totalDocsExamined: before.executionStats.totalDocsExamined,
    nReturned: before.executionStats.nReturned,
    executionTimeMillis: before.executionStats.executionTimeMillis
  });

  await complaints.createIndex({ status: 1 });

  const after = await complaints.find(query).explain('executionStats');
  console.log('AFTER INDEX (IXSCAN):', {
    stage: after.executionStats.executionStages?.inputStage?.stage || after.executionStats.executionStages?.stage,
    totalDocsExamined: after.executionStats.totalDocsExamined,
    nReturned: after.executionStats.nReturned,
    executionTimeMillis: after.executionStats.executionTimeMillis
  });
}
