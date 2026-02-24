'use client';

import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import { DndContext, closestCenter, DragEndEvent, useSensors, useSensor, PointerSensor, KeyboardSensor, type DraggableAttributes } from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToHorizontalAxis, restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import { motion, useAnimate } from 'framer-motion';
import { type SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { OptionType } from './constants';

export type SortableRenderProps = {
  isDragging: boolean;
  listeners: SyntheticListenerMap | undefined;
  attributes: DraggableAttributes;
  disabled?: boolean;
  setDisabled?: Dispatch<SetStateAction<boolean>>;
};

type SortableItemProps = {
  id: string;
  animation?: boolean;
  children: (props: SortableRenderProps) => React.JSX.Element;
}

export function SortableItem({ id, animation = false, children }: SortableItemProps) {
  const [disabled, setDisabled] = useState<boolean>(false);
  const [scope, animate] = useAnimate();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
  };

  useEffect(() => {
    if (!scope.current) return;
    animate(scope.current,
      { opacity: [0, 1], width: [0, 'auto'], height: [0, 'auto'] },
      { duration: 0.2 }
    );
  }, []);


  return (
    <div
      ref={setNodeRef}
      style={style}
      className='pointer-events-auto'
    >
      {animation ? (
        <motion.div
          ref={scope}
          className='center'
          exit={{ opacity: 0, width: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            width: 0,
            height: 0,
            opacity: 0,
          }}
        >
          {children({ isDragging, attributes, listeners, disabled, setDisabled })}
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

export function Dnd({ id, isBeside, setArray, items, children }: DndProps) {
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
      modifiers={[
        isBeside ? restrictToHorizontalAxis : restrictToVerticalAxis,
        restrictToParentElement,
      ]}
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