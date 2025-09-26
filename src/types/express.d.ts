import express from 'express';

declare module 'express-session' {
    interface SessionData {
        user: {
            id: string;
            username: string;
            email?: string;
        };
    }
}

declare module 'express' {
    interface Request {
        session: session.Session & Partial<session.SessionData>;
    }
}