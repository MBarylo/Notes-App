import React, { useState, useEffect } from 'react'
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import { motion } from 'framer-motion'
import styles from './Note.module.css'

const Note = () => {
  const [note, setNote] = useState('')
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('notes')
    return saved ? JSON.parse(saved) : []
  })
  const [editText, setEditText] = useState('')
  const [edit, setEdit] = useState(null)

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes))
  }, [notes])

  const addNote = (e) => {
    e.preventDefault()
    if (!note.trim()) return
    const newNote = { text: note, id: Date.now() }
    setNotes([...notes, newNote])
    setNote('')
  }

  const editNote = (id, text) => {
    setEdit(id)
    setEditText(text)
  }

  const deleteNote = (id) => {
    setNotes(notes.filter((t) => t.id !== id))
  }

  const saveNote = (id) => {
    setNotes(notes.map((t) => (t.id === id ? { ...t, text: editText } : t)))
    setEdit(null)
    setEditText('')
  }

  const onDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(notes)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)
    setNotes(items)
  }

  return (
    <div>
      <h1>Notes App</h1>
      <form onSubmit={addNote}>
        <input
          placeholder="Enter note..."
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={styles.input}
        />
        <button type="submit">Add</button>
      </form>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="notes">
          {(provided) => (
            <ul
              className={styles.list}
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {notes.map((t, index) => (
                <Draggable
                  key={t.id}
                  draggableId={t.id.toString()}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <motion.li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={styles.item}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        ...provided.draggableProps.style,
                        boxShadow: snapshot.isDragging
                          ? '0 8px 20px rgba(0,0,0,0.2)'
                          : '0 2px 6px rgba(0,0,0,0.15)',
                      }}
                    >
                      {edit === t.id ? (
                        <div className={styles.editRow}>
                          <input
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className={styles.input}
                          />
                          <button
                            onClick={() => saveNote(t.id)}
                            className={styles.saveButton}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEdit(null)}
                            className={styles.cancelButton}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className={styles.viewRow}>
                          <div className={styles.viewRowText}>{t.text}</div>
                          <div className={styles.buttonGroup}>
                            <button
                              onClick={() => editNote(t.id, t.text)}
                              className={styles.editButton}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteNote(t.id)}
                              className={styles.deleteButton}
                            >
                              ✖
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}

export default Note
