import 'dotenv/config';
import express from 'express';
import {
  ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import { getRandomEmoji, DiscordRequest } from './utils.js';
import { getShuffledOptions, getResult } from './game.js';

// Create an express app
const app = express();
// Get port, or default to 3000
const PORT = process.env.PORT || 3000;
// add cards here &y6x
const names = ["Albert, Levin Stormsaber", "Ian, Lovebound Knight"];

const oracles = [
'Type: Follower\nCost: 5\nAttack: 3\nLife: 5\nTrait: Levin\nClass: Swordcraft\nVoice: Max Mittelman\nEnhance (9): Deal 3 damage to all enemy followers. Give this follower "Can attack 2 times per turn."\nStorm',
'Type: Follower\nCost: 3\nAttack: 2\nLife: 2\nTrait: -\nClass: Swordcraft\nVoice: Zeno Robinson\nFanfare: Select another allied follower on the field and give it +1/+1.\nWard'
];

/**
 * Interactions endpoint URL where Discord will send HTTP requests
 * Parse request body and verifies incoming requests using discord-interactions package
 */
app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
  // Interaction id, type and data
  const { id, type, data } = req.body;

  /**
   * Handle verification requests
   */
  if (type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  /**
   * Handle slash command requests
   * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
   */
  if (type === InteractionType.APPLICATION_COMMAND) {
    const { name } = data;

    // "test" command
    if (name === 'test') {
      // Send a message into the channel where command was triggered from
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              // Fetches a random emoji to send from a helper function
              content: `hello world `
            }
          ]
        },
      });
    }

    if (name === 'lookup') {
      const objectName = req.body.data.options[0].value;
      const lowerName = objectName.toLowerCase();
      let cardName = "not found";
      let cardOracle = "";
      names.forEach((item, index) => {
          if (item.toLowerCase().includes(lowerName)) {
              cardName = item;
              cardOracle = oracles[index]
          }
      });

      // Send a message into the channel where command was triggered from
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              // Fetches a random emoji to send from a helper function
              content: `${objectName}\n${cardName}\n${cardOracle}`
            }
          ]
        },
      });
    }

    console.error(`unknown command: ${name}`);
    return res.status(400).json({ error: 'unknown command' });
  }

  console.error('unknown interaction type', type);
  return res.status(400).json({ error: 'unknown interaction type' });
});

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
