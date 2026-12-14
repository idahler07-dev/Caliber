"use client";

import * as React from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, Redo2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function TiptapEditor({
  initialContent,
  onChangeHtml,
  disabled = false,
  onSaveShortcut,
}: {
  initialContent: string;
  onChangeHtml: (html: string) => void;
  disabled?: boolean;
  onSaveShortcut?: () => void;
}) {
  const onChangeRef = React.useRef(onChangeHtml);
  onChangeRef.current = onChangeHtml;

  const onSaveRef = React.useRef(onSaveShortcut);
  onSaveRef.current = onSaveShortcut;

  const [, setToolbarTick] = React.useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        code: false,
      }),
    ],
    content: initialContent || "",
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Essay draft editor",
        class:
          "min-h-[340px] outline-none text-[16px] leading-[1.75] text-ink [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1",
      },
      handleKeyDown(_view, event) {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
          event.preventDefault();
          onSaveRef.current?.();
          return true;
        }
        return false;
      },
    },
    onUpdate({ editor: current }) {
      onChangeRef.current(current.getHTML());
      setToolbarTick((t) => t + 1);
    },
    onSelectionUpdate() {
      setToolbarTick((t) => t + 1);
    },
  });

  React.useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [editor, disabled]);

  const toolbarBtn = (
    active: boolean,
    label: string,
    onClick: () => void,
    icon: React.ReactNode,
    isDisabled = false,
  ) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={!editor || disabled || isDisabled}
      onClick={onClick}
      className={cn(
        "grid size-11 cursor-pointer place-items-center rounded-lg text-ink-2 transition-colors hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
        active && "bg-white text-ink shadow-[0_0_0_1px_var(--border)]",
      )}
    >
      {icon}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex flex-wrap items-center justify-between gap-2 border-b bg-subtle px-3 py-2"
      >
        <div className="flex flex-wrap items-center gap-1">
          {toolbarBtn(
            Boolean(editor?.isActive("bold")),
            "Bold",
            () => editor?.chain().focus().toggleBold().run(),
            <Bold className="size-4" aria-hidden="true" />,
          )}
          {toolbarBtn(
            Boolean(editor?.isActive("italic")),
            "Italic",
            () => editor?.chain().focus().toggleItalic().run(),
            <Italic className="size-4" aria-hidden="true" />,
          )}
          {toolbarBtn(
            Boolean(editor?.isActive("bulletList")),
            "Bullet list",
            () => editor?.chain().focus().toggleBulletList().run(),
            <List className="size-4" aria-hidden="true" />,
          )}
        </div>
        <div className="flex items-center gap-1">
          {toolbarBtn(
            false,
            "Undo",
            () => editor?.chain().focus().undo().run(),
            <Undo2 className="size-4" aria-hidden="true" />,
            !editor?.can().undo(),
          )}
          {toolbarBtn(
            false,
            "Redo",
            () => editor?.chain().focus().redo().run(),
            <Redo2 className="size-4" aria-hidden="true" />,
            !editor?.can().redo(),
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {!editor ? (
          <div className="min-h-[340px] animate-pulse rounded-xl bg-subtle/60" />
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>
    </div>
  );
}
