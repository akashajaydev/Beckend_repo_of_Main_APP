import { Connection } from 'mongoose';
import firebaseAdmin from 'firebase-admin'
import cron from './cron';
import colors from 'colors';

const constants = {
	db: undefined as Connection | undefined,
	firebaseAdmin: undefined as (typeof firebaseAdmin | undefined),
	cron: undefined as (typeof cron | undefined),
	colors: undefined as (typeof colors | undefined),
};

export default constants;