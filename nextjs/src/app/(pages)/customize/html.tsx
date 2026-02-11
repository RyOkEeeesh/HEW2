'use client';

import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, useTools } from './store';
import { OptionType, TOOL_MAP, ToolType } from './constants';
import { clsx } from 'clsx';
import { DndContext, closestCenter, DragEndEvent, useSensors, useSensor, PointerSensor, KeyboardSensor, type DraggableAttributes } from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToHorizontalAxis, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import { IconContext } from 'react-icons';
import { LuRedo2, LuUndo2, LuSave } from "react-icons/lu";
import { motion, AnimatePresence } from 'framer-motion';
import OPTIONS_MAP from './options';
import { type SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';


const BTN = 'w-10 h-10 2xl:w-12 2xl:h-12 center bg-zinc-700 rounded-3xl';
const OTHER_BTN = clsx(BTN, 'transform transition-all duration-100');
const OTHER_BTN_ABLE = 'cursor-pointer active:scale-90 pointer-events-auto';

function OtherTools() {
  const { trigger, setTrigger } = useTools.getState();
  const { undo, redo, canUndo, canRedo } = useStore(
    useShallow(s => ({
      undo: s.undo,
      redo: s.redo,
      canUndo: s.undoStack.length > 0,
      canRedo: s.redoStack.length > 0,
    }))
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <>
      <button
        className={clsx(OTHER_BTN, canUndo ? OTHER_BTN_ABLE : 'opacity-50')}
        onClick={undo}
        disabled={!canUndo}
        title='元に戻す'
      >
        <LuUndo2 />
      </button>
      <button
        className={clsx(OTHER_BTN, canRedo ? OTHER_BTN_ABLE : 'opacity-50')}
        onClick={redo}
        disabled={!canRedo}
        title='やり直す'
      >
        <LuRedo2 />
      </button>
      <button
        className={clsx(OTHER_BTN, trigger ? 'opacity-50' : OTHER_BTN_ABLE)}
        onClick={() => setTrigger(true)}
        disabled={trigger}
        title='保存'
      >
        <LuSave />
      </button>
    </>
  )
}

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;

    const el = ref.current;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: rect.width,
        height: rect.height,
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

type SortableRenderProps = {
  isDragging: boolean;
  listeners: SyntheticListenerMap | undefined;
  attributes: DraggableAttributes;
};

type SortableItemProps = {
  id: string;
  animation?: boolean;
  children: (props: SortableRenderProps) => React.JSX.Element;
}

function SortableItem({ id, animation = false, children }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className='pointer-events-auto'

    >
      {animation ? (
        <motion.div
          initial={{ opacity: 0, width: 0, height: 0, transition: { duration: 0.2 } }}
          animate={{ opacity: 1, width: 'auto', height: 'auto' }}
          exit={{
            opacity: 0,
            width: 0,
            height: 0,
            transition: { duration: 0.2 }
          }}
          className='center'
        >
          {children({ isDragging, attributes, listeners })}
        </motion.div>
      ) : (
        children({ isDragging, attributes, listeners })
      )}
    </div>
  );
}
type DndProps = {
  id: string;
  isBeside: boolean;
  setArray?: (a: any[]) => void;
  items: string[];
  children: React.JSX.Element | React.JSX.Element[];
}

function Dnd({ id, isBeside, setArray, items, children }: DndProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <DndContext
      sensors={sensors}
      id={id}
      collisionDetection={closestCenter}
      modifiers={[isBeside ? restrictToHorizontalAxis : restrictToVerticalAxis]}
      onDragEnd={({ active, over }: DragEndEvent) => {
        if (over == null || active.id === over.id) return;
        const oldIndex = items.findIndex(t => t === active.id);
        const newIndex = items.findIndex(t => t === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);
        if (setArray) setArray(newItems);
      }}
    >
      <SortableContext
        items={items}
        strategy={isBeside ? horizontalListSortingStrategy : verticalListSortingStrategy}
      >
        {children}
      </SortableContext>
    </DndContext>
  );
}

interface ToolBtnProps extends SortableRenderProps {
  t: ToolType;
}

function ToolBtn({ t, isDragging, attributes, listeners }: ToolBtnProps) {
  const { tool, setTool } = useTools(useShallow(s => ({ ...s })));
  const { title, Icon } = TOOL_MAP[t];
  const isTool = tool === t;
  return (
    <button
      {...attributes}
      {...listeners}
      className={clsx(BTN, 'transform transition-transform duration-150', isTool ? 'scale-120' : !isDragging && 'hover:scale-110 cursor-pointer', isDragging && 'cursor-grabbing')}
      onClick={() => setTool(t)}
      disabled={isTool}
      title={title}
    >
      <Icon />
    </button>
  )
}

function Toolbar() {
  const { toolBarPos, toolsOrder, setToolsOrder } = useTools(useShallow(s => ({ ...s })));
  const isBeside = toolBarPos === 't' || toolBarPos === 'b';

  return (
    <div className={clsx(isBeside ? 'w-full h-13 2xl:h-16' : 'h-full w-13 2xl:w-16', 'center gap-4', !isBeside && 'flex-col')}>
      <Dnd
        id='toolbar'
        isBeside={isBeside}
        setArray={setToolsOrder}
        items={toolsOrder}
      >
        {toolsOrder.map(t => (
          <SortableItem key={t} id={t} >{
            props => <ToolBtn t={t} {...props} />
          }</SortableItem>
        ))}
      </Dnd>
      <OtherTools />
    </div>
  );
}

interface OptionBtnProps extends SortableRenderProps {
  op: OptionType;
}

type OptionFadeProps = {
  children: React.JSX.Element;
}

function OptionFade({ children }: OptionFadeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, transition: { duration: 0.05 } }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.05 } }}
    >
      {children}
    </motion.div>
  )
}

function OptionBtn({ op, isDragging, attributes, listeners }: OptionBtnProps) {
  const { ref, size } = useElementSize<HTMLDivElement>();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isOperation, setIsOperation] = useState<boolean>(false);
  const { Icon, Children } = OPTIONS_MAP[op];
  const bind = !isOpen ? listeners : undefined;

  return (
    <div
      {...attributes}
      {...bind}
      onPointerEnter={() => setIsOpen(true)}
      onPointerLeave={() => setIsOpen(false)}
      className={clsx(
        BTN,
        'px-0 transition-all duration-300 overflow-hidden'
      )}
      style={{
        width: isOpen ? size.width : undefined,
        height: isOpen ? size.height : undefined,
      }}
    >
      <div
        ref={ref}
        className='p-3'
      >
        <AnimatePresence mode='wait'>
          {isOpen ? (
            <OptionFade key="children">
              <Children setIsOperation={setIsOperation} />
            </OptionFade>
          ) : (
            <OptionFade key="icon">
              <Icon />
            </OptionFade>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function OptionBar() {
  const { tool, optionBarPos, optionsOrder, setToolOptionsOrder } = useTools(useShallow(s => ({ ...s })));
  const items = optionsOrder[tool];
  const isBeside = optionBarPos === 't' || optionBarPos === 'b';
  return (
    <div className={clsx(isBeside ? 'h-fit w-full' : 'h-full w-fit', 'absolute flex justify-center gap-4 p-1', !isBeside && 'flex-col', optionBarPos === 't' || optionBarPos === 'l' ? 'items-start top-0 left-0' : 'items-end bottom-0 right-0')}>
      <AnimatePresence>
        <Dnd
          id='optionbar'
          isBeside={isBeside}
          setArray={setToolOptionsOrder}
          items={items}
        >
          <AnimatePresence>
            {items.map(o => (
              <SortableItem key={o} id={o} animation>{
                props => <OptionBtn op={o} {...props} />
              }</SortableItem>
            ))}
          </AnimatePresence>
        </Dnd>
      </AnimatePresence>
    </div>
  );
}

export function HtmlUI() {
  const { toolBarPos } = useTools(useShallow(s => ({ ...s })));
  return (
    <IconContext.Provider value={{ color: '#fff', size: '24px' }}>
      <div
        className={clsx('absolute h-full w-full pointer-events-none z-50 flex', toolBarPos === 'r' && 'flex-row-reverse', toolBarPos === 't' && 'flex-col', toolBarPos === 'b' && 'flex-col-reverse')}
      >
        <Toolbar />
        <div className='relative h-full w-full pointer-events-none' >
          <OptionBar />
        </div>
      </div>
    </IconContext.Provider>
  );
}
