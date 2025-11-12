import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import * as adminService from '../../services/adminService';

// Mock axios
vi.mock('axios');

describe('Admin Service', () => {
  const mockToken = 'admin-token-123';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getAdminStats', () => {
    it('fetches admin statistics successfully', async () => {
      const mockStats = {
        data: {
          success: true,
          data: {
            messages: { total: 100, new: 10 },
            bookings: { total: 50, pending: 5 },
            users: { total: 200, active: 180 }
          }
        }
      };

      axios.get.mockResolvedValueOnce(mockStats);

      const result = await adminService.getAdminStats(mockToken);

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/admin/stats'),
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
      expect(result.data.messages.total).toBe(100);
    });
  });

  describe('getAllMessages', () => {
    it('fetches all messages with filters', async () => {
      const params = { page: 1, limit: 20, status: 'nouveau' };
      
      axios.get.mockResolvedValueOnce({
        data: { success: true, data: [{ _id: '1', subject: 'Test' }] }
      });

      await adminService.getAllMessages(mockToken, params);

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/admin/messages'),
        expect.objectContaining({
          params,
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('updateMessageStatus', () => {
    it('updates message status successfully', async () => {
      const messageId = 'msg123';
      const statusData = { status: 'résolu', adminNotes: 'Issue resolved' };
      
      axios.patch.mockResolvedValueOnce({
        data: { success: true, data: { _id: messageId, ...statusData } }
      });

      const result = await adminService.updateMessageStatus(messageId, statusData, mockToken);

      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/messages/${messageId}/status`),
        statusData,
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('replyToMessage', () => {
    it('sends reply to message', async () => {
      const messageId = 'msg123';
      const responseMessage = 'Thank you for your message';
      
      axios.post.mockResolvedValueOnce({
        data: { success: true, message: 'Reply sent' }
      });

      await adminService.replyToMessage(messageId, responseMessage, mockToken);

      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/messages/${messageId}/reply`),
        { responseMessage },
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('deleteMessage', () => {
    it('deletes message successfully', async () => {
      const messageId = 'msg123';
      
      axios.delete.mockResolvedValueOnce({
        data: { success: true, message: 'Deleted' }
      });

      await adminService.deleteMessage(messageId, mockToken);

      expect(axios.delete).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/messages/${messageId}`),
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('getAllBookings', () => {
    it('fetches all bookings with filters', async () => {
      const params = { page: 1, status: 'confirmed' };
      
      axios.get.mockResolvedValueOnce({
        data: { success: true, data: [] }
      });

      await adminService.getAllBookings(mockToken, params);

      expect(axios.get).toHaveBeenCalledWith(
        expect.any(String), // URL can be absolute or relative
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            status: 'confirmed'
          }),
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('updateBookingStatus', () => {
    it('updates booking status', async () => {
      const bookingId = 'booking123';
      const status = 'confirmed';
      
      axios.patch.mockResolvedValueOnce({
        data: { success: true, data: { _id: bookingId, status } }
      });

      await adminService.updateBookingStatus(bookingId, status, mockToken);

      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/bookings/${bookingId}/status`),
        { status },
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('getAllUsers', () => {
    it('fetches all users with search', async () => {
      const params = { page: 1, search: 'john' };
      
      axios.get.mockResolvedValueOnce({
        data: { success: true, data: [] }
      });

      await adminService.getAllUsers(mockToken, params);

      expect(axios.get).toHaveBeenCalledWith(
        expect.any(String), // URL can be absolute or relative
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            search: 'john'
          }),
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('updateUserRole', () => {
    it('updates user role successfully', async () => {
      const userId = 'user123';
      const role = 'admin';
      
      axios.patch.mockResolvedValueOnce({
        data: { success: true, data: { _id: userId, role } }
      });

      await adminService.updateUserRole(userId, role, mockToken);

      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/users/${userId}/role`),
        { role },
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('toggleUserActive', () => {
    it('activates/deactivates user', async () => {
      const userId = 'user123';
      const isActive = false;
      
      axios.patch.mockResolvedValueOnce({
        data: { success: true, data: { _id: userId, isActive } }
      });

      await adminService.toggleUserActive(userId, isActive, mockToken);

      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/admin/users/${userId}/active`),
        { isActive },
        expect.objectContaining({
          headers: { 'Authorization': `Bearer ${mockToken}` }
        })
      );
    });
  });

  describe('Error Handling', () => {
    it('handles API errors correctly', async () => {
      axios.get.mockRejectedValueOnce({
        response: { 
          data: { message: 'Unauthorized' },
          status: 401
        }
      });

      await expect(
        adminService.getAdminStats(mockToken)
      ).rejects.toMatchObject({ 
        message: 'Unauthorized',
        code: 'UNAUTHORIZED',
        status: 401
      });
    });

    it('handles network errors', async () => {
      axios.get.mockRejectedValueOnce({
        request: {},
        message: 'Network Error'
      });

      await expect(
        adminService.getAdminStats(mockToken)
      ).rejects.toMatchObject({ 
        message: 'Erreur de connexion au serveur',
        code: 'NETWORK_ERROR'
      });
    });
  });
});
