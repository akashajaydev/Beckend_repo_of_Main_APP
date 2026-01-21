import cron from 'node-cron';
import helpers from './helpers';

// delete old files every hour
cron.schedule('0 * * * *', () => {
  console.log('⏱  Deleting old files!')
  helpers.deleteOldFiles()
  console.log('✅ Old files deleted!')
});

export default cron