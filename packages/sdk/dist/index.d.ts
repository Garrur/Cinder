import React from 'react';

interface CinderConfig {
    dsn: string;
    appId: string;
    environment?: string;
    release?: string;
    sampleRate?: number;
    sessionReplay?: boolean;
    maskInputs?: boolean;
    ignoreErrors?: Array<string | RegExp>;
    beforeSend?: (event: CinderEvent) => CinderEvent | null | false;
    debug?: boolean;
}
type EventType = 'error' | 'unhandled_rejection' | 'vital' | 'network' | 'custom' | 'transaction' | 'replay_chunk';
interface Breadcrumb {
    timestamp: number;
    type: 'navigation' | 'click' | 'fetch' | 'xhr' | 'console' | 'custom';
    category: string;
    message: string;
    data?: Record<string, unknown>;
    level?: 'debug' | 'info' | 'warning' | 'error';
}
interface StackFrame {
    filename?: string;
    function?: string;
    lineno?: number;
    colno?: number;
    in_app?: boolean;
}
interface ErrorInfo {
    type: string;
    value: string;
    stacktrace?: StackFrame[];
}
interface VitalInfo {
    metric: 'LCP' | 'INP' | 'CLS' | 'TTFB' | 'FCP' | 'custom';
    value: number;
    rating: 'good' | 'needs-improvement' | 'poor';
    url?: string;
    label?: string;
}
interface NetworkInfo {
    method: string;
    url: string;
    status?: number;
    duration?: number;
    requestSize?: number;
    responseSize?: number;
    slow?: boolean;
    failed?: boolean;
}
interface UserInfo {
    id?: string;
    email?: string;
    username?: string;
    [key: string]: unknown;
}
interface Transaction {
    id: string;
    name: string;
    startTime: number;
    endTime?: number;
    duration?: number;
    apdexT?: number;
    apdexScore?: number;
    tags?: Record<string, string>;
}
interface CinderEvent {
    id: string;
    type: EventType;
    appId: string;
    sessionId: string;
    release?: string;
    environment?: string;
    timestamp: number;
    fingerprint?: string;
    error?: ErrorInfo;
    breadcrumbs?: Breadcrumb[];
    vital?: VitalInfo;
    network?: NetworkInfo;
    user?: UserInfo;
    tags?: Record<string, string>;
    transaction?: Transaction;
    data?: Record<string, unknown>;
}

interface Props {
    children: React.ReactNode;
    fallback?: React.ReactNode | ((error: Error) => React.ReactNode);
    onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}
interface State {
    hasError: boolean;
    error: Error | null;
}
declare class CinderErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props);
    static getDerivedStateFromError(error: Error): State;
    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void;
    render(): React.ReactNode;
}

declare function init(config: CinderConfig): void;
declare function track(name: string, data?: Record<string, unknown>): void;
declare function setUser(user: UserInfo): void;
declare function addTag(key: string, value: string): void;
declare function mark(label: string, value?: number): void;
declare function startTransaction(name: string, apdexT?: number): Transaction;
declare function endTransaction(transaction: Transaction): void;
declare function optOut(): void;
declare function optIn(): void;
declare function isOptedOut(): boolean;
declare const cinder: {
    init: typeof init;
    track: typeof track;
    setUser: typeof setUser;
    addTag: typeof addTag;
    mark: typeof mark;
    startTransaction: typeof startTransaction;
    endTransaction: typeof endTransaction;
    optOut: typeof optOut;
    optIn: typeof optIn;
    isOptedOut: typeof isOptedOut;
};

export { CinderErrorBoundary, addTag, cinder as default, endTransaction, init, isOptedOut, mark, optIn, optOut, setUser, startTransaction, track };
export type { Breadcrumb, CinderConfig, CinderEvent, ErrorInfo, NetworkInfo, StackFrame, Transaction, UserInfo, VitalInfo };
