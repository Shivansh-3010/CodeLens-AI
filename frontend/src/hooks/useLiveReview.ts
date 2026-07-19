import { useState, useEffect, useCallback, useRef } from 'react';
import { Client, type IMessage } from '@stomp/stompjs';
import { useAuthStore } from '../store/authStore';
import { type CodeReviewResponse } from '../api/review';

const WEBSOCKET_URL = 'ws://localhost:8080/ws/review';

export function useLiveReview() {
  const { token, user } = useAuthStore();
  const [isConnected, setIsConnected] = useState(false);
  const [liveReviewResult, setLiveReviewResult] = useState<CodeReviewResponse | null>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!token || !user) return;
    
    const client = new Client({
      brokerURL: WEBSOCKET_URL,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: () => {
        // console.log('STOMP: ', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      setIsConnected(true);
      // Subscribe to the user's specific queue
      client.subscribe('/user/queue/review', (message: IMessage) => {
        if (message.body) {
          try {
            const response: CodeReviewResponse = JSON.parse(message.body);
            setLiveReviewResult(response);
          } catch (e) {
            console.error('Failed to parse live review result', e);
          }
        }
      });
    };

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    client.onWebSocketClose = () => {
      setIsConnected(false);
    };

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      setIsConnected(false);
    };
  }, [token, user]);

  const triggerLiveReview = useCallback((code: string, language: string, fileName?: string, providerOverride?: string) => {
    if (clientRef.current && clientRef.current.connected) {
      clientRef.current.publish({
        destination: '/app/live-review',
        body: JSON.stringify({ code, language, fileName, providerOverride })
      });
    } else {
      console.warn('STOMP client is not connected');
    }
  }, []);

  return { isConnected, liveReviewResult, triggerLiveReview };
}
