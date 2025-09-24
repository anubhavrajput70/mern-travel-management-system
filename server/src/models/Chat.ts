import { Schema, model, Document } from 'mongoose';

export interface IChat extends Document {
  from: Schema.Types.ObjectId;
  to: Schema.Types.ObjectId;
  message: string;
  read: boolean;
  roomId: string;
}

const chatSchema = new Schema<IChat>({
  from: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  roomId: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Create index for querying chat history
chatSchema.index({ roomId: 1, createdAt: -1 });

export const Chat = model<IChat>('Chat', chatSchema);
