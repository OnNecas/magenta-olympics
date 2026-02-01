import { promises as fs } from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'data', 'events.json');

async function readEvents() {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function writeEvents(events) {
  await fs.writeFile(dataFilePath, JSON.stringify(events, null, 2));
}

export async function GET() {
  const events = await readEvents();
  return Response.json(events);
}

export async function POST(request) {
  const event = await request.json();
  const events = await readEvents();
  
  const newEvent = {
    id: Date.now().toString(),
    ...event,
    createdAt: new Date().toISOString(),
  };
  
  events.push(newEvent);
  await writeEvents(events);
  
  return Response.json(newEvent, { status: 201 });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return Response.json({ error: 'ID is required' }, { status: 400 });
  }

  const events = await readEvents();
  const filteredEvents = events.filter(e => e.id !== id);
  
  if (events.length === filteredEvents.length) {
     return Response.json({ error: 'Event not found' }, { status: 404 });
  }

  await writeEvents(filteredEvents);
  return Response.json({ success: true });
}
