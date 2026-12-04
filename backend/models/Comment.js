
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        ticket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            required: true,
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 1000,
        },
    },
    {
        timestamps: true,
    }
);

// Retrieve ticket comments efficiently
commentSchema.index({
    ticket: 1,
    createdAt: 1,
    _id: 1,
});

const Comment = mongoose.model(
    "Comment",
    commentSchema
);

export default Comment;
