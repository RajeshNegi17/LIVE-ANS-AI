import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export default async function handler(req, res) {
  const session_id = req.query.session_id || req.query.session || "";
  console.log("Session ID received:", session_id);
  try {
    const command = new ScanCommand({
      TableName: process.env.DYNAMO_TABLE || "qa-results",
    });
    const response = await client.send(command);
    console.log("Total items in DB:", response.Items?.length);
    const items = (response.Items || [])
      .map(item => {
        const unmarshalled = unmarshall(item);
        if (typeof unmarshalled.qa_pairs === 'string') {
          try {
            unmarshalled.qa_pairs = JSON.parse(unmarshalled.qa_pairs);
          } catch(e) {}
        }
        return unmarshalled;
      })
      .filter(item => !session_id || item.session_id === session_id)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
    console.log("Filtered items:", items.length);
    return res.status(200).json(items);
  } catch (err) {
    console.error("DynamoDB error:", err.message);
    return res.status(200).json([]);
  }
}
