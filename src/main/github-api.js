const axios = require("axios");

class GitHubAPI {
    constructor(token, orgName) {
        this.orgName = orgName;
        this.api = axios.create({
            baseURL: "https://api.github.com",
            headers: {
                Authorization: `token ${token}`,
                Accept: "application/vnd.github.v3+json",
            },
        });
    }

    /**
     * Kiểm tra kết nối Token hợp lệ
     */
    async testConnection() {
        try {
            const res = await this.api.get("/user");
            return { success: true, user: res.data.login };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.message || err.message,
            };
        }
    }

    /**
     * Lấy danh sách các Teams trong Organization
     */
    async getExistingTeams() {
        try {
            const res = await this.api.get(`/orgs/${this.orgName}/teams`, {
                params: { per_page: 100 },
            });
            return {
                success: true,
                teams: res.data.map((team) => team.name),
            };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.message || err.message,
                teams: [],
            };
        }
    }

    /**
     * Tạo Team trong Organization
     */
    async createTeam(name) {
        try {
            const res = await this.api.post(`/orgs/${this.orgName}/teams`, {
                name: name,
                privacy: "closed",
            });
            return { success: true, slug: res.data.slug };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.message || err.message,
            };
        }
    }

    /**
     * Tạo Repository trong Organization
     */
    async createRepo(name) {
        try {
            await this.api.post(`/orgs/${this.orgName}/repos`, {
                name: name,
                private: false,
                auto_init: false,
            });
            return { success: true };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.message || err.message,
            };
        }
    }

    /**
     * Add Repository vào Team và cấp quyền READ
     */
    async addRepoToTeam(teamSlug, repoName) {
        try {
            await this.api.put(
                `/orgs/${this.orgName}/teams/${teamSlug}/repos/${this.orgName}/${repoName}`,
                { permission: "pull" },
            );
            return { success: true };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.message || err.message,
            };
        }
    }
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { GitHubAPI, sleep };
