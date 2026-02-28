import amqp from "amqplib";
import dotenv from "dotenv";

dotenv.config();

let connection: amqp.ChannelModel;
let channel: amqp.Channel;

export const setupAmqp = async (): Promise<void> => {
  try {
    const amqpUrl = `amqp://${process.env.AMQP_USER}:${process.env.AMQP_PASSWORD}@${process.env.AMQP_HOST}:${process.env.AMQP_PORT}/${process.env.AMQP_VHOST}`;

    connection = await amqp.connect(amqpUrl);
    channel = await connection.createChannel();

    // Setup queues
    await channel.assertQueue("chatbot-queue", { durable: true });

    console.log("Connected to AMQP broker");
  } catch (error) {
    console.error("Failed to connect to AMQP broker:", error);
    throw error;
  }
};

export const getChannel = (): amqp.Channel => {
  if (!channel) {
    throw new Error("AMQP channel not initialized");
  }
  return channel;
};

export const closeAmqp = async (): Promise<void> => {
  if (channel) {
    await channel.close();
  }
  if (connection) {
    await connection.close();
  }
};
