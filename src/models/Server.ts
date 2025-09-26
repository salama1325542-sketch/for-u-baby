import mongoose, { Document, Schema } from 'mongoose';

export interface IServer extends Document {
    name: string;
    game: string;
    owner: mongoose.Types.ObjectId;
    specifications: {
        ram: number;
        players: number;
        version: string;
        mods: boolean;
    };
    status: 'active' | 'inactive' | 'pending' | 'suspended' | 'installing' | 'failed';
    pterodactylId?: string; // ID الخاص بالسيرفر في Pterodactyl
    node?: string;
    allocation?: number;
    ipAddress?: string;
    port?: number;
    createdAt: Date;
    expiresAt: Date;
    lastStatusCheck: Date;
}

const serverSchema = new Schema({
    name: { type: String, required: true },
    game: { type: String, required: true, default: 'minecraft' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    specifications: {
        ram: { type: Number, required: true, default: 2 },
        players: { type: Number, required: true, default: 10 },
        version: { type: String, default: '1.20.1' },
        mods: { type: Boolean, default: false }
    },
    status: { 
        type: String, 
        enum: ['active', 'inactive', 'pending', 'suspended', 'installing', 'failed'], 
        default: 'pending' 
    },
    pterodactylId: String,
    node: String,
    allocation: Number,
    ipAddress: String,
    port: Number,
    createdAt: { type: Date, default: Date.now },
    expiresAt: Date,
    lastStatusCheck: { type: Date, default: Date.now }
});

export default mongoose.model<IServer>('Server', serverSchema);