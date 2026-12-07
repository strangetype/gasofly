type CommonData = {
	modelState: 'start' | 'level' | 'result';
	levelHasBuilt: boolean;
	loading: number;
};

export const commonData: CommonData = {
	modelState: 'start',
	levelHasBuilt: false,
	loading: 0,
};
