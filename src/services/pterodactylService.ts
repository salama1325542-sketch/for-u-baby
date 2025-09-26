import axios from 'axios';

export interface PterodactylServer {
    id: string;
    name: string;
    identifier: string;
    status: string;
    node: string;
    allocation: number;
}

export interface CreateServerOptions {
    name: string;
    userId: number;
    ram: number;
    disk: number;
    cpu: number;
    eggId?: number;
    dockerImage?: string;
    startupCommand?: string;
    environment?: { [key: string]: string };
}

export class PterodactylService {
    private apiUrl: string;
    private apiKey: string;

    constructor() {
        this.apiUrl = process.env.PTERODACTYL_URL || 'http://192.168.111.128';
        this.apiKey = process.env.PTERODACTYL_API_KEY || '';
    }

    private getHeaders() {
        return {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
    }

    /**
     * إنشاء سيرفر جديد في Pterodactyl
     */
    async createServer(options: CreateServerOptions): Promise<PterodactylServer> {
        try {
            // الحصول على التخصيص المتاح
            const allocation = await this.getAvailableAllocation();

            const serverData = {
                name: options.name,
                user: options.userId,
                egg: options.eggId || 1, // Minecraft egg
                docker_image: options.dockerImage || 'ghcr.io/pterodactyl/yolks:java_17',
                startup: options.startupCommand || 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
                environment: {
                    SERVER_JARFILE: 'server.jar',
                    SERVER_MEMORY: options.ram * 1024,
                    BUILD_NUMBER: 'latest',
                    ...options.environment
                },
                limits: {
                    memory: options.ram * 1024,
                    swap: 0,
                    disk: options.disk * 1024,
                    io: 500,
                    cpu: options.cpu * 100,
                },
                feature_limits: {
                    databases: 0,
                    backups: 1,
                },
                allocation: {
                    default: allocation.id
                },
                start_on_completion: true
            };

            const response = await axios.post(
                `${this.apiUrl}/api/application/servers`,
                serverData,
                { headers: this.getHeaders() }
            );

            return response.data.attributes;
        } catch (error: any) {
            console.error('Pterodactyl API Error:', error.response?.data || error.message);
            throw new Error(`Failed to create server: ${error.message}`);
        }
    }

    /**
     * الحصول على تخصيص متاح
     */
    private async getAvailableAllocation(): Promise<any> {
        try {
            // في حالتك, استخدام التخصيص الافتراضي (1)
            return { id: 1 };
        } catch (error) {
            throw new Error('No available allocations');
        }
    }

    /**
     * الحصول على حالة السيرفر
     */
    async getServerStatus(serverId: string): Promise<any> {
        try {
            const response = await axios.get(
                `${this.apiUrl}/api/application/servers/${serverId}`,
                { headers: this.getHeaders() }
            );
            return response.data.attributes;
        } catch (error) {
            throw new Error('Failed to get server status');
        }
    }

    /**
     * تشغيل السيرفر
     */
    async startServer(serverId: string): Promise<void> {
        try {
            await axios.post(
                `${this.apiUrl}/api/client/servers/${serverId}/power`,
                { signal: 'start' },
                { headers: this.getHeaders() }
            );
        } catch (error) {
            throw new Error('Failed to start server');
        }
    }

    /**
     * إيقاف السيرفر
     */
    async stopServer(serverId: string): Promise<void> {
        try {
            await axios.post(
                `${this.apiUrl}/api/client/servers/${serverId}/power`,
                { signal: 'stop' },
                { headers: this.getHeaders() }
            );
        } catch (error) {
            throw new Error('Failed to stop server');
        }
    }

    /**
     * إعادة تشغيل السيرفر
     */
    async restartServer(serverId: string): Promise<void> {
        try {
            await axios.post(
                `${this.apiUrl}/api/client/servers/${serverId}/power`,
                { signal: 'restart' },
                { headers: this.getHeaders() }
            );
        } catch (error) {
            throw new Error('Failed to restart server');
        }
    }

    /**
     * حذف السيرفر
     */
    async deleteServer(serverId: string): Promise<void> {
        try {
            await axios.delete(
                `${this.apiUrl}/api/application/servers/${serverId}`,
                { headers: this.getHeaders() }
            );
        } catch (error) {
            throw new Error('Failed to delete server');
        }
    }
}