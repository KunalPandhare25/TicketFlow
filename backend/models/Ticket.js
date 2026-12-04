
import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    title: {
      type: String,
      required: [true, "Ticket title is required"],
      trim: true,
      minlength: 5,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    category: {
      type: String,
      enum: [
        "Technical",
        "Account",
        "Billing",
        "Feature Request",
        "General",
        "Other",
      ],
      default: "General",
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    slaDeadline: {
      type: Date,
      default: null,
    },

    isEscalated: {
      type: Boolean,
      default: false,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },

    reopenCount: {
      type: Number,
      default: 0,
      min: 0,
    },


    slaStartedAt: {
      type: Date,
      default: null,
    },

    lastReopenedAt: {
      type: Date,
      default: null,
    },

    reopenHistory: [
      {
        reason: {
          type: String,
          required: true,
          trim: true,
          minlength: 10,
          maxlength: 500,
        },

        reopenedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        previousStatus: {
          type: String,
          enum: ["Resolved", "Closed"],
          required: true,
        },

        reopenedAt: {
          type: Date,
          required: true,
        },
      },
    ],

    feedbackHistory: [
      {
        cycle: {
          type: Number,
          required: true,
          min: 0,
        },

        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
          validate: {
            validator: Number.isInteger,
            message: "Rating must be an integer",
          },
        },

        message: {
          type: String,
          trim: true,
          maxlength: 1000,
          default: "",
        },

        submittedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        submittedAt: {
          type: Date,
          required: true,
        },
      },
    ],

  },
  {
    timestamps: true,
  }
);

// Database indexes
ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ status: 1, priority: 1 });
ticketSchema.index({ isEscalated: 1, slaDeadline: 1 });

ticketSchema.index({
  assignedTo: 1,
});

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
