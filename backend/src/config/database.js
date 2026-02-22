const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Drop old TTL index on bookings if it exists (was auto-deleting expired bookings)
    try {
      const bookingsCollection = conn.connection.collection('bookings');
      const indexes = await bookingsCollection.indexes();
      const ttlIndex = indexes.find(idx => idx.expireAfterSeconds !== undefined && idx.key && idx.key.expiresAt !== undefined);
      if (ttlIndex) {
        await bookingsCollection.dropIndex(ttlIndex.name);
        console.log('🔧 Dropped old TTL index on bookings collection');
      }
    } catch (idxErr) {
      // Index might not exist, that's fine
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
