'use client';

import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { StarInput } from '@/components/StarRating';
import { useSubmitReviewMutation } from '@/store/api';
import { getErrorMessage } from '@/lib/auth';

/** Rate & review a course. Shown once the student is at least halfway through. */
export function ReviewForm({
    enrollmentId,
    courseId,
    initialRating,
    initialReview,
    onSaved,
}: {
    enrollmentId: string;
    courseId?: string;
    initialRating?: number;
    initialReview?: string;
    onSaved?: () => void;
}) {
    const [rating, setRating] = useState(initialRating || 0);
    const [review, setReview] = useState(initialReview || '');
    const [editing, setEditing] = useState(!initialRating);
    const [submitReview, { isLoading }] = useSubmitReviewMutation();

    useEffect(() => {
        setRating(initialRating || 0);
        setReview(initialReview || '');
        setEditing(!initialRating);
    }, [initialRating, initialReview]);

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rating) {
            toast.error('Pick a star rating first');
            return;
        }
        try {
            await submitReview({ id: enrollmentId, courseId, rating, review: review.trim() || undefined }).unwrap();
            toast.success(initialRating ? 'Review updated' : 'Thanks for your review!');
            setEditing(false);
            onSaved?.();
        } catch (err) {
            toast.error(getErrorMessage(err, 'Could not save your review'));
        }
    };

    return (
        <Card>
            <CardContent>
                <div className="mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                        {initialRating ? 'Your review' : 'How is this course so far?'}
                    </h3>
                </div>

                {!editing ? (
                    <div className="space-y-3">
                        <StarInput value={rating} onChange={() => setEditing(true)} disabled />
                        {review && <p className="whitespace-pre-wrap text-slate-700">{review}</p>}
                        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                            Edit review
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={save} className="space-y-4">
                        <StarInput value={rating} onChange={setRating} disabled={isLoading} />
                        <Textarea
                            label="Review (optional)"
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            maxLength={1000}
                            rows={3}
                            placeholder="What did you like? What could be better?"
                        />
                        <div className="flex gap-2">
                            <Button type="submit" isLoading={isLoading} disabled={!rating}>
                                {initialRating ? 'Update review' : 'Submit review'}
                            </Button>
                            {initialRating ? (
                                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                                    Cancel
                                </Button>
                            ) : null}
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
