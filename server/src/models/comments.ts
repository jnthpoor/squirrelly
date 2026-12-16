import { Schema, model, type Document } from 'mongoose';

export interface IComment extends Document { 
    squirrelUUID: string;
    textContent: string;
    username: string;
    createdAt?: Date;
}

const commentSchema = new Schema<IComment>({
        squirrelUUID: {
            type: String,
            required: true,
        },
        textContent: {
            type: String,
            required: true,
        },
        username: {
            type: String,
        },
}, { timestamps: true });

export interface IComments extends Document {
    arrayOfComments: IComment[];
}

const Comments = model<IComment>('Comment', commentSchema);

export default Comments;