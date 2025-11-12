import { memo } from "react";
import clsx from "clsx";
import { ConversationMessage } from "@/lib/agent";
import { formatTime } from "@/lib/time";

interface Props {
  message: ConversationMessage;
}

const bubbleStyle = {
  user: "self-end bg-wa-light text-wa-dark",
  agent: "self-start bg-[#202c33] text-[#e9edef]"
};

const MessageBubble = memo(function MessageBubble({ message }: Props) {
  return (
    <div className={clsx("flex flex-col max-w-[85%] rounded-lg px-3 py-2 shadow-sm gap-1", bubbleStyle[message.role])}>
      <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
      <span className="text-xs self-end opacity-80">{formatTime(message.timestamp)}</span>
    </div>
  );
});

export default MessageBubble;
