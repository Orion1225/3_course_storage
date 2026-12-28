type AuthCallback = () => void;

class AuthObserver {
    private subscribers: AuthCallback[];

    constructor() {
        this.subscribers = [];
    }

    subscribe(callback: AuthCallback): () => void {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter((sub) => sub !== callback);
        };
    }

    notifyUnauthorized(): void {
        for (const callback of this.subscribers) {
            callback();
        }
    }
}

export const authObserver = new AuthObserver();
