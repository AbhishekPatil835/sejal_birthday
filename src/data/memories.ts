export type Memory = {
	id: string;
	imagePath: string;
	alt: string;
	caption: string;
};

export const memories: Memory[] = [
	{
		id: "memory-01",
		imagePath: "/images/memories/1.jpeg",
		alt: "Portrait of a woman wearing a rose-pink top and a white scarf.",
		caption: "A portrait in rose",
	},
	{
		id: "memory-02",
		imagePath: "/images/memories/2.jpeg",
		alt: "Close selfie of two people.",
		caption: "Close and smiling",
	},
	{
		id: "memory-03",
		imagePath: "/images/memories/3.jpeg",
		alt: "Two people looking at each other beside the water.",
		caption: "Eyes across the water",
	},
	{
		id: "memory-04",
		imagePath: "/images/memories/4.jpeg",
		alt: "Two people smiling close together outdoors among greenery.",
		caption: "A smile among the green",
	},
];