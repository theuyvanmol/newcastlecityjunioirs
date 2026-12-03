import { bookingHandler } from '../../lib/bookings.mjs';
export default function handler(req,res){return bookingHandler(req,res,req.query.id)}
