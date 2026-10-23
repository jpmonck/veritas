import { WebSocket } from 'ws';
import { ResearchContext, ResearchContextSchema } from '@/lib/schemas/theological';

export interface Participant {
  id: string;
  name: string;
  color: string; // For UI cursor/annotation colors
  cursorPosition?: {
    reference: string;
    wordIndex: number;
  };
  annotations: Annotation[];
}

export interface Annotation {
  id: string;
  author: Participant['id'];
  reference: string;
  wordIndex?: number;
  text: string;
  timestamp: Date;
  color: string;
}

export interface SessionUpdate {
  type: 'cursor_move' | 'annotation_add' | 'annotation_delete' | 'context_update' | 'user_join' | 'user_leave';
  participantId?: string;
  data: any;
  timestamp: Date;
}

export class LiveResearchSession {
  private sessionId: string;
  private ws: WebSocket | null = null;
  private participants: Map<string, Participant> = new Map();
  private sharedContext: ResearchContext | null = null;
  private updateCallbacks: Set<(update: SessionUpdate) => void> = new Set();
  
  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }
  
  async connect(userId: string, userName: string): Promise<void> {
    // Connect to WebSocket server
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || `ws://localhost:3001`;
    this.ws = new WebSocket(`${wsUrl}/sessions/${this.sessionId}`);
    
    return new Promise((resolve, reject) => {
      this.ws!.on('open', () => {
        // Send join message
        this.ws!.send(JSON.stringify({
          type: 'join',
          userId,
          userName,
        }));
        resolve();
      });
      
      this.ws!.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        this.handleMessage(message);
      });
      
      this.ws!.on('error', reject);
    });
  }
  
  private handleMessage(message: any) {
    const update: SessionUpdate = {
      type: message.type,
      participantId: message.userId,
      data: message.data,
      timestamp: new Date(message.timestamp),
    };
    
    switch (message.type) {
      case 'cursor_move':
        this.updateParticipantCursor(message.userId, message.data);
        break;
      case 'annotation_add':
        this.recordAnnotation(message.data);
        break;
      case 'context_update':
        this.updateSharedContext(message.data);
        break;
      case 'user_join':
        this.addParticipant(message.data);
        break;
      case 'user_leave':
        this.removeParticipant(message.data.userId);
        break;
    }
    
    // Notify all subscribers
    this.updateCallbacks.forEach(callback => callback(update));
  }
  
  moveCursor(reference: string, wordIndex: number) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    
    this.ws.send(JSON.stringify({
      type: 'cursor_move',
      reference,
      wordIndex,
    }));
  }
  
  addAnnotation(reference: string, wordIndex: number | undefined, text: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    
    const annotation: Annotation = {
      id: `ann_${Date.now()}`,
      author: 'current_user', // Replace with actual user ID
      reference,
      wordIndex,
      text,
      timestamp: new Date(),
      color: this.getParticipantColor('current_user'),
    };
    
    this.ws.send(JSON.stringify({
      type: 'annotation_add',
      data: annotation,
    }));
  }
  
  updateResearchContext(context: ResearchContext) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    
    const validated = ResearchContextSchema.parse(context);
    this.sharedContext = validated;
    
    this.ws.send(JSON.stringify({
      type: 'context_update',
      data: validated,
    }));
  }
  
  subscribe(callback: (update: SessionUpdate) => void) {
    this.updateCallbacks.add(callback);
    return () => this.updateCallbacks.delete(callback);
  }
  
  getParticipants(): Participant[] {
    return Array.from(this.participants.values());
  }
  
  getSharedContext(): ResearchContext | null {
    return this.sharedContext;
  }
  
  private updateParticipantCursor(userId: string, cursor: { reference: string; wordIndex: number }) {
    const participant = this.participants.get(userId);
    if (participant) {
      participant.cursorPosition = cursor;
    }
  }
  
  /**
   * Fold an annotation received from another participant into their record.
   * Renamed from `addAnnotation`, which collided with the public
   * `addAnnotation(reference, wordIndex, text)` above and, being declared later,
   * silently shadowed it: sending an annotation over the socket was impossible
   * and inbound ones overwrote the method instead.
   */
  private recordAnnotation(annotation: Annotation) {
    const participant = this.participants.get(annotation.author);
    if (participant) {
      participant.annotations.push(annotation);
    }
  }
  
  private updateSharedContext(context: ResearchContext) {
    this.sharedContext = ResearchContextSchema.parse(context);
  }
  
  private addParticipant(participant: Participant) {
    this.participants.set(participant.id, participant);
  }
  
  private removeParticipant(userId: string) {
    this.participants.delete(userId);
  }
  
  private getParticipantColor(userId: string): string {
    const colors = ['#d4af37', '#8b0000', '#228B22', '#4169E1', '#FF6347'];
    const index = Array.from(this.participants.keys()).indexOf(userId);
    return colors[index % colors.length] || colors[0];
  }
  
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
