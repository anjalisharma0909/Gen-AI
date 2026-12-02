import "dotenv/config";
import readline from "node:readline/promises"; // user se input lene ke liye
import { ChatGroq } from "@langchain/groq";
import { HumanMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { createAgent } from "langchain"; 
import { sendEmail } from "./mail.service.js";
import * as z from "zod";//generate data in format

const emailTool = tool(
  sendEmail,
  {
    name: "emailTool",
    description: "This tool is used to send an email",
    schema: z.object({
      to: z.string().email().describe("The email address of the recipient"),
      subject: z.string().describe("The subject of the email"),
      html: z.string().describe("The HTML content of the email"),
    })
  }
)

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const model = new ChatGroq({
  model: "openai/gpt-oss-20b",
});
const messages = [];

const agent = createAgent({//jo bhi tool ai ko call krne rehte h bo ye krta hai 
  model,
  tools: [emailTool]
})

while(true){
  const userInput = await rl.question("\x1b[32mUser:\x1b[0m ");//give user input to model
  
  messages.push(new HumanMessage(userInput))
  const response = await agent.invoke({ messages })
  //when u invoke the agent then ai gives u a full history in response

  messages.push(response.messages[ response.messages.length - 1 ])
  
  console.log(`\x1b[34mAI:\x1b[0m ${response.messages[response.messages.length - 1].content}`); // print model response
}

rl.close();