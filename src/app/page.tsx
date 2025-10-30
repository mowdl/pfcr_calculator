'use client'

import { Button } from "@/components/ui/button";
import { getNumbers, insertNumber } from "@/drizzle/testTable";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function Home() {

  const queryClient = useQueryClient()

  const { data: numbers } = useQuery({
    queryKey: ['numbers'],
    queryFn: getNumbers,
  });

  const addNumber = useMutation({
    mutationFn: insertNumber,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['numbers'] })
    }
  })

  return <div className="flex flex-col gap-4 max-w-md items-center">
      <div>
        {numbers?.map((number) => <div key={number.id}>{number.number} - {number.createdAt.toISOString()}</div>)}
      </div>
      <Button onClick={() => {
        addNumber.mutate({ number: Math.round(Math.random() * 1000)})
      }}>
        Add number
      </Button>
    </div>;
}
