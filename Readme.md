# CmdVault

## Overview

CmdVault is a modern command management platform designed for developers to organize, store, and instantly recall frequently used commands such as Git, npm, Docker, Linux, and framework-specific commands.

Instead of memorizing commands or searching through old notes, CmdVault provides a structured, hierarchical workspace where commands can be organized into folders, categorized using tags, and accessed through powerful search capabilities.

Built with a clean developer-focused interface inspired by Notion and VS Code, CmdVault prioritizes speed, readability, and productivity.

---

## Features

### Folder-Based Organization

* Create and manage multiple folders
* Organize commands by technology or project
* Clean sidebar navigation with folder icons
* Workspace-based command management

### Hierarchical Cell System

* Create unlimited Main Cells
* Create unlimited Sub-Cells under each Main Cell
* Expand and collapse command groups
* Nested command organization
* Drag-and-drop reordering

### Command Management

* Store frequently used commands
* Add descriptions and notes
* One-click copy to clipboard
* Auto-save changes in real time
* Favorite important commands

### Search & Navigation

* Global instant search
* Command Palette (Ctrl + K)
* Search across folders and commands
* Keyboard navigation support
* Fast command retrieval

### Tag System

* Add custom tags
* Categorize commands efficiently
* Filter commands using tags
* Examples:

  * #git
  * #docker
  * #npm
  * #linux

### User Experience

* Dark mode by default
* Smooth animations
* Minimal and distraction-free interface
* Keyboard-first workflow
* Responsive design

---

## Tech Stack

### Frontend

* React
* Tailwind CSS
* Zustand (State Management)
* React DnD / dnd-kit (Drag & Drop)

### Backend

* FastAPI
* Python

### Database

* MongoDB
* Motor / PyMongo

---

## Architecture

```text
Client (React)
       |
       v
FastAPI Backend
       |
       v
MongoDB Database
```

### Database Collections

#### Folders

```json
{
  "_id": "folder_id",
  "name": "GitHub",
  "icon": "folder"
}
```

#### Cells

```json
{
  "_id": "cell_id",
  "folderId": "folder_id",
  "parentId": null,
  "title": "Push to Git",
  "content": "",
  "tags": ["git"],
  "favorite": false
}
```

#### Sub-Cells

```json
{
  "_id": "subcell_id",
  "parentId": "cell_id",
  "content": "git push origin main"
}
```

---

## Project Structure

```text
CmdVault/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── database/
│   │   └── main.py
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/your-username/cmdvault.git
cd cmdvault
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

### Backend Setup

```bash
cd backend

pip install -r requirements.txt

uvicorn app.main:app --reload
```

### MongoDB

Update the MongoDB connection string in your backend configuration file.

```env
MONGODB_URI=mongodb://localhost:27017/cmdvault
```

---

## Core Workflow

1. Create a folder (GitHub, Docker, Linux, etc.)
2. Add a Main Cell for a concept.
3. Add Sub-Cells containing commands.
4. Tag commands for easier searching.
5. Use Ctrl + K to instantly find commands.
6. Copy commands with a single click.

Example:

```text
Folder: GitHub

Main Cell:
Push Changes

Sub-Cell:
git add .

Sub-Cell:
git commit -m "Initial Commit"

Sub-Cell:
git push origin main
```

---

## Future Enhancements

* User Authentication
* Team Workspaces
* Command Sharing
* AI Command Suggestions
* Command History Tracking
* Markdown Support
* Import/Export Functionality
* Offline Mode
* Browser Extension

---

## Performance Goals

* Fast command lookup
* Instant search results
* Optimized rendering for large command collections
* Efficient MongoDB indexing
* Real-time autosave

---

## Use Cases

* Git Command Management
* Docker Cheat Sheets
* Linux Command Storage
* Development Setup Documentation
* Project-Specific Commands
* Learning and Revision
