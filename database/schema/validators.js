export const complaintValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['title', 'description', 'category', 'priority', 'status', 'createdBy'],
    properties: {
      title: { bsonType: 'string', minLength: 5, maxLength: 120 },
      description: { bsonType: 'string', minLength: 10, maxLength: 3000 },
      category: {
        enum: ['IT & Network', 'Facilities', 'Academics', 'Transport', 'Security', 'Other']
      },
      priority: {
        enum: ['Low', 'Medium', 'High', 'Urgent']
      },
      status: {
        enum: ['Open', 'In Progress', 'Resolved', 'Rejected']
      },
      createdBy: { bsonType: 'objectId' }
    }
  }
};

export async function applyValidators(db) {
  const collections = await db.listCollections({ name: 'complaints' }).toArray();
  if (collections.length) {
    await db.command({
      collMod: 'complaints',
      validator: complaintValidator,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  } else {
    await db.createCollection('complaints', {
      validator: complaintValidator,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  }
  console.log('MongoDB JSON Schema validator configured on complaints collection.');
}
