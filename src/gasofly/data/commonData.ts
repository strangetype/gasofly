type CommonData = {
	modelState: 'start' | 'level' | 'result';
	loading: number;
};

export const commonData: CommonData = {
	modelState: 'start',
	loading: 0,
};
