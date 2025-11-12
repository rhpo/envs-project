import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import * as reviewService from '../../services/reviewService';

// Mock axios
vi.mock('axios');

describe('Review Service', () => {
  const mockToken = 'fake-token-123';
  const mockDestinationId = 'dest123';
  const mockReviewId = 'review123';
  const mockUserId = 'user123';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('createReview', () => {
    it('creates a review successfully', async () => {
      const reviewData = {
        destination: mockDestinationId,
        rating: 5,
        title: 'Amazing place!',
        comment: 'Had a wonderful time visiting this destination.'
      };

      const mockResponse = {
        data: {
          success: true,
          data: { _id: mockReviewId, ...reviewData }
        }
      };

      axios.post.mockResolvedValueOnce(mockResponse);

      const result = await reviewService.createReview(reviewData, mockToken);

      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/reviews'),
        reviewData,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });

    it('handles create review error', async () => {
      axios.post.mockRejectedValueOnce({
        response: { data: { message: 'Validation error' }, status: 400 }
      });

      await expect(
        reviewService.createReview({}, mockToken)
      ).rejects.toMatchObject({ 
        message: 'Validation error',
        code: 'VALIDATION_ERROR',
        status: 400
      });
    });
  });

  describe('getDestinationReviews', () => {
    it('fetches destination reviews successfully', async () => {
      const mockReviews = {
        data: {
          success: true,
          data: [
            { _id: '1', rating: 5, title: 'Great!' },
            { _id: '2', rating: 4, title: 'Good' }
          ],
          pagination: { page: 1, pages: 1, total: 2 }
        }
      };

      axios.get.mockResolvedValueOnce(mockReviews);

      const result = await reviewService.getDestinationReviews(mockDestinationId);

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/destination/${mockDestinationId}`),
        expect.objectContaining({
          params: expect.any(Object)
        })
      );
      expect(result.data).toHaveLength(2);
    });

    it('uses custom parameters', async () => {
      const params = { page: 2, limit: 5, sort: '-rating' };
      
      axios.get.mockResolvedValueOnce({ data: { data: [] } });

      await reviewService.getDestinationReviews(mockDestinationId, params);

      expect(axios.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining(params)
        })
      );
    });
  });

  describe('updateReview', () => {
    it('updates a review successfully', async () => {
      const updateData = { rating: 4, title: 'Updated title' };
      
      axios.put.mockResolvedValueOnce({
        data: { success: true, data: { _id: mockReviewId, ...updateData } }
      });

      const result = await reviewService.updateReview(mockReviewId, updateData, mockToken);

      expect(axios.put).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/${mockReviewId}`),
        updateData,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('deleteReview', () => {
    it('deletes a review successfully', async () => {
      axios.delete.mockResolvedValueOnce({
        data: { success: true, message: 'Review deleted' }
      });

      const result = await reviewService.deleteReview(mockReviewId, mockToken);

      expect(axios.delete).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/${mockReviewId}`),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('markReviewHelpful', () => {
    it('marks review as helpful', async () => {
      axios.post.mockResolvedValueOnce({
        data: { success: true, data: { helpfulCount: 5 } }
      });

      const result = await reviewService.markReviewHelpful(mockReviewId, mockToken);

      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/${mockReviewId}/helpful`),
        {},
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('unmarkReviewHelpful', () => {
    it('removes helpful mark from review', async () => {
      axios.delete.mockResolvedValueOnce({
        data: { success: true, data: { helpfulCount: 4 } }
      });

      const result = await reviewService.unmarkReviewHelpful(mockReviewId, mockToken);

      expect(axios.delete).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/${mockReviewId}/helpful`),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('getUserReviews', () => {
    it('fetches user reviews successfully', async () => {
      axios.get.mockResolvedValueOnce({
        data: { success: true, data: [{ _id: '1', rating: 5 }] }
      });

      const result = await reviewService.getUserReviews(mockUserId, mockToken);

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/user/${mockUserId}`),
        expect.objectContaining({
          params: expect.any(Object),
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('moderateReview', () => {
    it('moderates review successfully', async () => {
      const moderationData = { status: 'approved', moderationNote: 'Looks good' };
      
      axios.patch.mockResolvedValueOnce({
        data: { success: true, data: { _id: mockReviewId, ...moderationData } }
      });

      const result = await reviewService.moderateReview(mockReviewId, moderationData, mockToken);

      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/reviews/${mockReviewId}/moderate`),
        moderationData,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('getPendingReviews', () => {
    it('fetches pending reviews for admin', async () => {
      axios.get.mockResolvedValueOnce({
        data: { 
          success: true, 
          data: [{ _id: '1', status: 'pending' }] 
        }
      });

      const result = await reviewService.getPendingReviews(mockToken);

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/reviews/admin/pending'),
        expect.objectContaining({
          params: expect.any(Object),
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`
          })
        })
      );
      expect(result.success).toBe(true);
    });
  });
});
